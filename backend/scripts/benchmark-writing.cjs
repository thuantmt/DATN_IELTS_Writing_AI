// Run from backend with: node --env-file=.env --experimental-strip-types scripts/benchmark-writing.cjs
const {randomUUID,createHash}=require("node:crypto");
const assert=require("node:assert/strict");
const {startServer,registerLearner,api}=require("../test/harness.cjs");
const {sampleAnswers}=require("../../frontend/src/features/practice/sampleAnswers.ts");
const {configured,PROMPT_VERSION,RUBRIC_VERSION}=require("../dist/ai/provider");

const samples=[
  ["T1-LINE","wp-library-loans-v1"],
  ["T2-OP","wp-school-kitchen-v1"],
  ["T1-TABLE","wp-rail-services-v1"],
  ["T2-AD","wp-digital-tickets-v1"],
  ["T1-MAP","wp-station-square-v1",`The two plans show the redevelopment of Station Square between 2000 and 2025. Two of the four features shown were replaced, while the shops and bus stop were still present in the later plan.

Overall, the square gained a facility for cyclists and an area of gardens. Both replaced facilities connected with cars or taxis, while the areas for buses and shopping occupied the same positions in the two plans.

In 2000, the car park took up the upper left of the plan, across from the bus stop. In the lower part of the square, the shops were on the left side and the taxi rank was on the right. In the 2025 plan, a cycle hub occupies the former car park site. The bus stop remains to its right. Below the bus stop, the taxi rank has been replaced with gardens, while the shops are still shown in the lower left. Thus one site on each side changed, with one feature on each side remaining in place.`],
  ["T1-PROC","wp-paper-cycle-v1",`The diagram illustrates the process used to make new paper from discarded notebooks. There are six stages, starting with the collection of the notebooks and ending with dry pieces of paper cut from the newly formed sheets.

Overall, the early stages prepare the used paper for recycling by separating it from other notebook materials and breaking it into smaller pieces. The later stages turn this paper into a wet pulp and then back into solid sheets. Water is added during preparation of the pulp, while drying takes place after the sheets have already been formed.

To begin, used notebooks are collected. Their covers and wire are then removed, leaving the paper to be processed separately. Next, the paper is shredded and the shreds are mixed with water. This produces the pulp used in the next step. The pulp is pressed into sheets. At the final stage, these sheets are dried and cut, completing the conversion of the original notebook pages into new paper.`],
];

async function observe(url,actor,jobId,started){
  const response=await fetch(url+"/ai/jobs/"+jobId+"/events",{
    headers:{Cookie:actor.cookie,"X-WritePath-Client":"web"},signal:AbortSignal.timeout(130_000),
  });
  assert.equal(response.status,200,"Event stream unavailable");
  const decoder=new TextDecoder();
  let buffer="",firstScoreMs=null;
  for await(const chunk of response.body){
    buffer+=decoder.decode(chunk,{stream:true});
    let boundary;
    while((boundary=buffer.indexOf("\n\n"))!==-1){
      const data=buffer.slice(0,boundary).split("\n").find(line=>line.startsWith("data: "));
      buffer=buffer.slice(boundary+2);
      if(!data)continue;
      const job=JSON.parse(data.slice(6)),elapsedMs=Math.round(performance.now()-started);
      if(job.scoring && firstScoreMs===null)firstScoreMs=elapsedMs;
      if(job.status==="completed" || job.status==="failed")return {job,firstScoreMs,elapsedMs};
    }
  }
  throw Error("Event stream ended before job completion");
}

async function main(cleanup){
  const cfg=configured();
  assert.equal(new URL(cfg.base).hostname,"generativelanguage.googleapis.com","Expected Gemini configuration");
  const server=await startServer({after:action=>cleanup.push(action)},{AI_API_KEY:cfg.key,AI_BASE_URL:cfg.base,AI_MODEL:cfg.model});
  const {url,db}=server;
  const actor=await registerLearner(url);
  const call=(path,method,body,key)=>api(url,path,{actor,method,body,key});
  console.log(JSON.stringify({type:"run",startedAt:new Date().toISOString(),node:process.version,
    provider:new URL(cfg.base).hostname,configuredModel:cfg.model,promptVersion:PROMPT_VERSION,rubricVersion:RUBRIC_VERSION,
    database:"writepath_test",planned:samples.length}));

  for(const [sample,questionVersionId,supplement] of samples){
    const text=supplement??sampleAnswers[questionVersionId];
    assert.ok(text,"Missing sample "+sample);
    const essay=await call("/essays","POST",{questionVersionId});
    assert.equal(essay.status,201,"Could not open sample "+sample);
    const path="/essays/"+essay.data.id;
    const draft=await call(path+"/draft","PATCH",{text,outline:"",expectedRevision:0});
    assert.equal(draft.status,200,"Could not save sample "+sample);
    const version=await call(path+"/versions","POST",{draftRevision:draft.data.revision},randomUUID());
    assert.equal(version.status,201,"Could not submit sample "+sample);
    const start=performance.now();
    const queued=await call("/ai/evaluations","POST",{essayVersionId:version.data.id});
    const acceptedMs=Math.round(performance.now()-start);
    if(queued.status!==202){
      console.log(JSON.stringify({type:"sample",sample,questionVersionId,status:"rejected",httpStatus:queued.status,acceptedMs}));
      continue;
    }
    const result=await observe(url,actor,queued.data.jobId,start);
    const callRows=await db.aiInvocation.findMany({where:{jobId:queued.data.jobId},orderBy:{startedAt:"asc"}});
    const invocations=callRows.map(row=>({stage:row.stage,http:row.httpStatus,
      waitFromCreateMs:row.startedAt-Date.parse(result.job.createdAt),
      durationMs:row.finishedAt?row.finishedAt-row.startedAt:null,
      inputTokens:row.inputTokens,outputTokens:row.outputTokens}));
    console.log(JSON.stringify({type:"sample",sample,questionVersionId,words:text.match(/\S+/gu).length,
      textHash:createHash("sha256").update(text).digest("hex"),versionId:version.data.id,jobId:result.job.id,
      model:result.job.model,promptVersion:result.job.promptVersion,rubricVersion:result.job.rubricVersion,
      status:result.job.status,stage:result.job.stage,errorCode:result.job.errorCode,attempts:result.job.attempts,
      acceptedMs,firstScoreMs:result.firstScoreMs,elapsedMs:result.elapsedMs,invocations,
      scores:result.job.scoring?.criteria.map(({criterion,score})=>[criterion,score])??null}));
    if(invocations.some(row=>[401,403,404,429].includes(row.http)))break;
  }
}

const cleanup=[];
main(cleanup).catch(error=>{
  console.error(error instanceof Error ? error.message : "Benchmark failed");
  process.exitCode=1;
}).finally(async()=>{for(const action of cleanup.reverse())await action();});
