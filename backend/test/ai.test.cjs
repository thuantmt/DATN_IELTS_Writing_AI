const test=require("node:test");
const assert=require("node:assert/strict");
const {createServer}=require("node:http");
const {once}=require("node:events");
const {randomUUID}=require("node:crypto");
const {startServer,registerLearner,api}=require("./harness.cjs");

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const passage="Reliable buses connect residents to work.";
test("Gemini grading requests four task-specific keyed scores and validates the returned evidence",async t=>{
  const {callProvider,readScoring}=require("../dist/ai/provider");
  const base="https://generativelanguage.googleapis.com/v1beta/openai";
  for (const [key,value] of Object.entries({AI_BASE_URL:base,AI_MODEL:"test-model",AI_API_KEY:"test-only"})) {
    const old=process.env[key];
    t.after(()=>{if(old===undefined) delete process.env[key]; else process.env[key]=old;});
    process.env[key]=value;
  }
  let expected, evidenceId = "S2"; 
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    assert.equal(url,base+"/chat/completions");
    const request=JSON.parse(options.body);
    const payload=JSON.parse(request.messages[1].content);
    assert.equal(payload.essayPassages.S2,passage);
    const format=request.response_format;
    if(format.json_schema.name==="writing_explanation") {
      return Response.json({choices:[{message:{content:JSON.stringify({summary:"Revise.",priorities:[{code:"development",evidence:evidenceId,suggestion:"Explain."}]})}}]});
    }
    assert.equal(format.type,"json_schema");
    const schema=format.json_schema.schema.properties.criteria;
    assert.deepEqual(schema.required,expected);
    assert.deepEqual(Object.keys(schema.properties),expected);
    const criteria=Object.fromEntries(expected.map(name=>[name,{score:7,evidence:evidenceId,reason:"Clear reasoning."}]));
    return Response.json({choices:[{message:{content:JSON.stringify({criteria})}}]});
  });
  const db={aiInvocation:{create:async()=>({id:"test"}),update:async()=>({})}};
  for(const task of ["Task 1","Task 2"]){
    expected=[task==="Task 1"?"TA":"TR","CC","LR","GRA"];
    const ctx={task,text:"First sentence. "+passage};
    const result=await callProvider(db,{ctx,base,model:"test-model",stage:"scoring"});
    assert.deepEqual(readScoring(result,ctx).criteria.map(row=>row.criterion),expected);
    assert.equal(result.criteria.CC.evidence,passage);
    const args={ctx,base,model:"test-model",stage:"explanation"};
    assert.equal((await callProvider(db,args)).priorities[0].evidence,passage);
    evidenceId="S999";
    await assert.rejects(callProvider(db,args),{message:"AI_OUTPUT_EVIDENCE"});
    evidenceId="S2";
    result.criteria.CC.evidence="Invented";
    assert.throws(()=>readScoring(result,ctx),{message:"AI_OUTPUT_EVIDENCE"});
    delete result.criteria.CC;
    assert.throws(()=>readScoring(result,ctx),{message:"AI_OUTPUT_CRITERIA"});
  }
});
test("Invalid scoring fields, quotations and priority codes produce safe diagnostic codes",()=>{
  const {readScoring,readExplanation}=require("../dist/ai/provider");
  const ctx={task:"Task 2",text:passage,allowedCodes:["development"]};
  const criteria=["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6.5,evidence:passage,reason:"Relevant."}));
  for(const [patch,expected] of [
    [{criterion:"TA"},"AI_OUTPUT_CRITERIA"],
    [{score:6.25},"AI_OUTPUT_SCORE"],
    [{evidence:"An invented sentence."},"AI_OUTPUT_EVIDENCE"],
    [{reason:""},"AI_OUTPUT_STRUCTURE"]
  ]) {
    assert.throws(()=>readScoring({criteria:[{...criteria[0],...patch},...criteria.slice(1)]},ctx),{message:expected});
  }
  assert.throws(()=>readExplanation({summary:"Revise.",priorities:[{code:"unknown",evidence:passage,suggestion:"Explain."}]},ctx),{message:"AI_OUTPUT_ISSUE_CODE"});
});
async function versionFor(s,actor){
  const call=(path,method,body,key)=>api(s.url,path,{actor,method,body,key});
  const essay=(await call("/essays","POST",{questionVersionId:"q1-v1",mode:"practice"})).data;
  const draft=await call("/essays/"+essay.id+"/draft","PATCH",{text:passage,outline:"",expectedRevision:0});
  assert.equal(draft.status,200);
  const version=await call("/essays/"+essay.id+"/versions","POST",{draftRevision:1},randomUUID());
  assert.equal(version.status,201);
  return {essay:essay.id,version:version.data.id};
}
async function waitFor(s,actor,id,status){
  for(let i=0;i<120;i++){
    const r=await api(s.url,"/ai/jobs/"+id,{actor});
    assert.equal(r.status,200,JSON.stringify(r.error));
    if(r.data.status===status)return r.data;
    await delay(120);
  }
  throw Error("Timed out waiting for "+status);
}
test("AI test session restriction and unconfigured provider leave saved work intact",async t=>{
  const s=await startServer(t),actor=await registerLearner(s.url);
  const call=(path,method,body,key)=>api(s.url,path,{actor,method,body,key});
  const assessment=await call("/assessment-sessions","POST",{purpose:"entry",tasks:["Task 1","Task 2"]});
  assert.equal(assessment.status,201);
  assert.equal((await call("/conversations","POST",{essayId:assessment.data.essays[0].id,draftRevision:0})).status,403);
  const own=await versionFor(s,actor);
  assert.equal((await call("/ai/evaluations","POST",{essayVersionId:own.version})).status,503);
  const conversation=await call("/conversations","POST",{essayId:own.essay,draftRevision:1});
  const denied=await call("/conversations/"+conversation.data.id+"/messages","POST",{text:"Help",draftRevision:1},randomUUID());
  assert.equal(denied.status,503);
  assert.equal((await call("/essays/"+own.essay,"GET")).data.draft.text,passage);
  assert.equal(await s.db.aiJob.count({where:{ownerId:actor.id}}),0);
});
test("HTTP 200 provider output failures retain distinct causes across scoring retries",async t=>{
  const replies=[
    {finish_reason:"length",message:{content:'{"criteria":'}},
    {finish_reason:"stop",message:{content:"invalid JSON"}},
    {finish_reason:"stop",message:{content:JSON.stringify({criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6,evidence:"Fabricated.",reason:"Example."}))})}}
  ];
  const provider=createServer((req,res)=>{
    req.resume();
    res.writeHead(200,{"Content-Type":"application/json"});
    res.end(JSON.stringify({choices:[replies.shift()]}));
  });
  provider.listen(0,"127.0.0.1");await once(provider,"listening");
  t.after(()=>new Promise(resolve=>provider.close(resolve)));
  const s=await startServer(t,{AI_BASE_URL:"http://127.0.0.1:"+provider.address().port+"/v1",AI_MODEL:"local",AI_API_KEY:"local-only"});
  const actor=await registerLearner(s.url),own=await versionFor(s,actor);
  const post=(path,body)=>api(s.url,path,{actor,method:"POST",body});
  const job=await post("/ai/evaluations",{essayVersionId:own.version});
  const id=job.data.jobId;
  for(const code of ["AI_OUTPUT_TRUNCATED","AI_OUTPUT_JSON","AI_OUTPUT_EVIDENCE"]){
    const failed=await waitFor(s,actor,id,"failed");
    assert.equal(failed.errorCode,code);assert.equal(failed.stage,"scoring");assert.equal(failed.scoring,null);
    if(replies.length)assert.equal((await post("/ai/jobs/"+id+"/retry",{failedStage:"scoring"})).status,202);
  }
  assert.equal(await s.db.aiInvocation.count({where:{jobId:id,httpStatus:200}}),3);
});
test("Persisted AI jobs retain stage 1 across failure and restart; chat stream belongs to the original revision",async t=>{
  let scoringCalls=0,explanationCalls=0,chatCalls=0;
  const provider=createServer(async(req,res)=>{
    let bytes="";for await(const chunk of req)bytes+=chunk;
    const b=JSON.parse(bytes);
    if(b.stream){
      chatCalls++;
      assert.equal(b.stream_options.include_usage,true);
      res.writeHead(200,{"Content-Type":"text/event-stream"});
      res.write("data: "+JSON.stringify({choices:[{delta:{content:"Develop the idea."}}]})+"\n\n");
      res.write("data: "+JSON.stringify({choices:[],usage:{prompt_tokens:21,completion_tokens:4,total_tokens:25}})+"\n\n");
      return res.end("data: [DONE]\n\n");
    }
    let result,usage;
    if(b.messages[0].content.includes("Estimate four")){
      scoringCalls++;result={criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6.5,evidence:passage,reason:"The claim is precise."}))};
      usage={prompt_tokens:100,completion_tokens:10,total_tokens:110,cost:{amount:"0.00001234",currency:"USD"}};
    }else{
      explanationCalls++;
      if(explanationCalls===1){
        res.writeHead(503,{"Content-Type":"application/json"});
        return res.end(JSON.stringify({error:{usage:{prompt_tokens:11,cost:"0.005",currency:"EUR"}}}));
      }
      result={summary:"Develop the example.",priorities:[{code:"development",evidence:passage,suggestion:"Explain the effect."}]};
    }
    res.writeHead(200,{"Content-Type":"application/json"});res.end(JSON.stringify({usage,choices:[{message:{content:JSON.stringify(result)}}]}));
  });
  provider.listen(0,"127.0.0.1");await once(provider,"listening");t.after(()=>new Promise(resolve=>provider.close(resolve)));
  const s=await startServer(t,{AI_BASE_URL:"http://127.0.0.1:"+provider.address().port+"/v1",AI_MODEL:"local-integration-test",AI_API_KEY:"local-test-only"});
  const actor=await registerLearner(s.url),other=await registerLearner(s.url),own=await versionFor(s,actor);
  const call=(path,method,body,key)=>api(s.url,path,{actor,method,body,key});
  const queued=await call("/ai/evaluations","POST",{essayVersionId:own.version});
  assert.equal(queued.status,202,JSON.stringify(queued.error));
  const id=queued.data.jobId;
  const failed=await waitFor(s,actor,id,"failed");
  assert.equal(failed.stage,"explanation");assert.equal(failed.scoring.criteria.length,4);assert.equal(failed.explanation,null);
  assert.equal((await api(s.url,"/ai/jobs/"+id,{actor:other})).status,404);
  assert.equal((await call("/ai/jobs/"+id+"/retry","POST",{failedStage:"scoring"})).status,409);
  await s.restart();
  assert.deepEqual((await call("/ai/jobs/"+id,"GET")).data.scoring,failed.scoring);
  assert.equal((await call("/ai/jobs/"+id+"/retry","POST",{failedStage:"explanation"})).status,202);
  const complete=await waitFor(s,actor,id,"completed");
  assert.deepEqual(complete.scoring,failed.scoring);assert.equal(scoringCalls,1);assert.equal(explanationCalls,2);
  const conversation=await call("/conversations","POST",{essayId:own.essay,draftRevision:1});
  const messagePath="/conversations/"+conversation.data.id+"/messages",key=randomUUID();
  const body={text:"Help me develop this sentence.",draftRevision:1,selectedText:passage};
  const msg=await call(messagePath,"POST",body,key);
  assert.equal(msg.status,202,JSON.stringify(msg.error));
  assert.equal((await call(messagePath,"POST",body,key)).data.jobId,msg.data.jobId);
  await call("/essays/"+own.essay+"/draft","PATCH",{text:"A newer draft.",outline:"",expectedRevision:1});
  const stream=await fetch(s.url+"/ai/jobs/"+msg.data.jobId+"/events",{headers:{Cookie:actor.cookie},signal:AbortSignal.timeout(25000)});
  assert.equal(stream.status,200);
  const str=await stream.text();assert.match(str,/event: completed/);assert.match(str,/Develop the idea/);
  const old=await call("/conversations?essayId="+own.essay+"&draftRevision=1","GET");
  assert.equal(old.data.jobs[0].conversationId,conversation.data.id);assert.equal(chatCalls,1);
  const newer=await call("/conversations?essayId="+own.essay+"&draftRevision=2","GET");
  assert.deepEqual(newer.data.jobs,[]);
  assert.equal((await call(messagePath,"POST",body,randomUUID())).status,409);
  const invocations=await s.db.aiInvocation.findMany({where:{jobId:{in:[id,msg.data.jobId]}},orderBy:{startedAt:"asc"}});
  assert.deepEqual(invocations.map(row=>[row.stage,row.httpStatus,row.inputTokens,row.outputTokens,row.totalTokens,row.cost?.toString()??null,row.currency]),[
    ["scoring",200,100,10,110,"0.00001234","USD"],
    ["explanation",503,11,null,null,"0.005","EUR"],
    ["explanation",200,null,null,null,null,null],
    ["chat",200,21,4,25,null,null],
  ]);
  assert.equal((await call("/admin/metrics","GET")).status,403);
  await s.db.user.update({where:{id:other.id},data:{role:"admin"}});
  const metrics=await api(s.url,"/admin/metrics",{actor:other});
  assert.equal(metrics.status,200,JSON.stringify(metrics.error));
  const {aiUsage}=metrics.data;
  assert.ok(aiUsage.tokens.inputTokens>=132 && aiUsage.tokens.outputTokens>=14 && aiUsage.tokens.totalTokens>=135);
  assert.ok(aiUsage.reporting.totalTokens<aiUsage.invocations);
  assert.ok(aiUsage.costs.some(c=>c.currency==="USD"&& Number(c.amount)>=0.00001234));
  assert.ok(aiUsage.costs.some(c=>c.currency==="EUR"&& Number(c.amount)>=0.005));
});
test("Editorial assignment, independent review, rights verification and immutable publication",async t=>{
  const s=await startServer(t);
  const author=await registerLearner(s.url),reviewer=await registerLearner(s.url),admin=await registerLearner(s.url);
  await s.db.user.update({where:{id:admin.id},data:{role:"admin"}});
  for(const u of [author,reviewer]){
    await s.db.user.update({where:{id:u.id},data:{role:"teacher"}});
    await s.db.teacherPermission.create({data:{userId:u.id,task:"Task 2",author:true,review:true}});
  }
  const post=(actor,path,body)=>api(s.url,path,{actor,method:"POST",body});
  const a=await post(admin,"/editorial/assignments",{authorId:author.id,task:"Task 2",brief:"Urban design",dueAt:new Date(Date.now()+86400000)});
  assert.equal(a.status,201);
  const material={title:"Walkability",task:"Task 2",topic:"Society",type:"Opinion",prompt:"Discuss the advantages of walkable streets.",source:"Original local test material.",rights:"Created for testing.",premium:false};
  const draft=await post(author,"/questions",{...material,assignmentId:a.data.id});
  assert.equal(draft.status,201,JSON.stringify(draft.error));
  const row="/question-versions/"+draft.data.id;
  assert.equal((await post(author,row+"/submit-review",{})).status,201);
  assert.equal((await post(author,row+"/review",{verdict:"approve",rationale:"self"})).status,403);
  assert.equal((await post(reviewer,row+"/review",{verdict:"approve",rationale:"Clear task and attribution."})).status,201);
  assert.equal((await post(admin,row+"/publish",{rightsConfirmed:false,reason:"not checked"})).status,400);
  assert.equal((await post(admin,row+"/publish",{rightsConfirmed:true,reason:"Original author grants permission."})).status,201);
  const edit=await api(s.url,row,{actor:author,method:"PATCH",body:{...material,title:"Revised"}});
  assert.equal(edit.status,409);
  const v2=await post(author,"/questions",{...material,title:"Revised",parentVersionId:draft.data.id});
  assert.equal(v2.data.versionNo,2);
  assert.equal((await s.db.questionVersion.findUnique({where:{id:draft.data.id}})).title,"Walkability");
  assert.equal(await s.db.editorialEvent.count({where:{questionVersionId:draft.data.id}}),4);
});

test("Administrator retires a term, tests a model and activates the exact configuration for subsequent jobs",async t=>{
  const seenModels=[];
  const provider=createServer(async(req,res)=>{
    let raw="";for await(const chunk of req)raw+=chunk;
    const body=JSON.parse(raw);
    seenModels.push(body.model);
    const scoring=body.messages[0].content.includes("Estimate four");
    const sample=scoring
      ? {criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6.5,evidence:passage,reason:"Specific supporting claim."}))}
      : {summary:"Explain the effect.",priorities:[{code:"development",evidence:passage,suggestion:"Develop the consequence."}]};
    res.writeHead(200,{"Content-Type":"application/json"});
    res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(sample)}}]}));
  });
  provider.listen(0,"127.0.0.1");await once(provider,"listening");
  t.after(()=>new Promise(resolve=>provider.close(resolve)));
  const s=await startServer(t,{AI_BASE_URL:"http://127.0.0.1:"+provider.address().port+"/v1",AI_MODEL:"default-local",AI_API_KEY:"local-test-only"});
  const admin=await registerLearner(s.url), author=await registerLearner(s.url),learner=await registerLearner(s.url);
  await s.db.user.update({where:{id:admin.id},data:{role:"admin"}});
  await s.db.user.update({where:{id:author.id},data:{role:"teacher"}});
  await s.db.teacherPermission.create({data:{userId:author.id,task:"Task 2",author:true}});
  const request=(actor,path,method,body)=>api(s.url,path,{actor,method,body});
  const code="topic-"+randomUUID();
  const term=await request(admin,"/admin/taxonomy","POST",{kind:"topic",code,label:"Urban networks"});
  assert.equal(term.status,201);
  const material={title:"Local topic",task:"Task 2",type:"Opinion",topic:code,prompt:"Discuss public transport.",source:"WritePath Test",rights:"Original",premium:false};
  const draft=await request(author,"/questions","POST",material);
  assert.equal(draft.status,201,JSON.stringify(draft.error));
  const retired=await request(admin,"/admin/taxonomy/"+term.data.id,"PATCH",{label:"Urban networks (archive)",active:false});
  assert.equal(retired.data.active,false);
  assert.equal((await request(author,"/questions","POST",material)).status,400);
  assert.equal((await s.db.questionVersion.findUnique({where:{id:draft.data.id}})).topic,code);
  const configs="/admin/ai-configs", model="candidate-"+randomUUID();
  const options={label:"Model acceptance",model,instructions:"Give constructive suggestions."};
  assert.equal((await request(learner,configs,"POST",options)).status,403);
  const config=await request(admin,configs,"POST",options);
  assert.equal(config.status,201);
  const selected=configs+"/"+config.data.id;
  assert.equal((await request(admin,selected+"/activate","POST",{})).status,409);
  const probe=await request(admin,selected+"/test","POST",{questionVersionId:"q1-v1",text:passage});
  assert.equal(probe.status,201,JSON.stringify(probe.error));
  const previous=await s.db.aiConfig.findFirst({where:{active:true}});
  try{
    const activated=await request(admin,selected+"/activate","POST",{});
    assert.equal(activated.data.active,true);
    assert.equal(await s.db.aiConfig.count({where:{active:true}}),1);
    const own=await versionFor(s,learner);
    const queued=await request(learner,"/ai/evaluations","POST",{essayVersionId:own.version});
    assert.equal(queued.status,202);
    const done=await waitFor(s,learner,queued.data.jobId,"completed");
    assert.equal(done.model,model);
    assert.equal((await s.db.aiJob.findUnique({where:{id:done.id}})).configId,config.data.id);
    assert.deepEqual(seenModels,[model,model,model,model]);
  }finally{
    await s.db.$transaction(async tx=>{
      await tx.aiConfig.update({where:{id:config.data.id},data:{active:false}});
      if(previous)await tx.aiConfig.update({where:{id:previous.id},data:{active:true}});
    });
  }
});

test("Task-specific provider messages use chart references, the exact essay prompt and only the displayed version's AI scores", async t => {
  const chartText = "Region A reached 90% in 2020.";
  const essayText = "Online learning lets students organise their own time.";
  const calls = [];
  const provider = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = JSON.parse(raw);
    const system = body.messages[0].content;
    const content = body.messages[1].content;
    const data = JSON.parse(Array.isArray(content) ? content[0].text : content);
    const stage = body.stream ? "chat" : system.includes("Estimate four") ? "scoring" : "explanation";
    calls.push({stage, system, data, image: Array.isArray(content) && content[1]?.type === "image_url"});
    if (body.stream) {
      res.writeHead(200, {"Content-Type":"text/event-stream"});
      return res.end('data: {"choices":[{"delta":{"content":"Feedback."}}]}\n\ndata: [DONE]\n\n');
    }
    const chart = data.task === "Task 1";
    const reason = chart ? "The reference shows 30%, not 90%." : "The classroom view is missing.";
    const result = stage === "scoring"
      ? {criteria:[chart ? "TA" : "TR","CC","LR","GRA"].map(criterion => ({criterion,score:6.5,evidence:data.text,reason}))}
      : {summary:reason,priorities:[{code:chart ? "overview" : "development",evidence:data.text,suggestion:reason}]};
    res.writeHead(200, {"Content-Type":"application/json"});
    res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(result)}}]}));
  });
  provider.listen(0,"127.0.0.1"); await once(provider,"listening");
  t.after(()=>new Promise(resolve=>provider.close(resolve)));
  const s = await startServer(t,{AI_BASE_URL:"http://127.0.0.1:"+provider.address().port+"/v1", AI_MODEL:"local", AI_API_KEY:"local-test"});
  const learner = await registerLearner(s.url), admin = await registerLearner(s.url);
  await s.db.user.update({where:{id:admin.id},data:{role:"admin"}});
  const post = (actor,path,body,key) => api(s.url,path,{actor,method:"POST",body,key});
  const config = await post(admin,"/admin/ai-configs",{label:"Chart test",model:"local",instructions:"Keep explanations brief."});
  const probe = await post(admin,"/admin/ai-configs/"+config.data.id+"/test",{questionVersionId:"q2-v1",text:chartText});
  assert.equal(probe.status,201,JSON.stringify(probe.error));
  const [chartScore,chartExplanation] = calls;
  assert.equal(chartScore.stage,"scoring");
  assert.match(chartScore.system,/For Task Achievement/);
  assert.equal(chartScore.image,true);
  assert.equal(chartScore.data.text,chartText);
  assert.deepEqual(chartScore.data.referenceData.series[0].values,[10,30]);
  assert.equal(chartExplanation.stage,"explanation");
  assert.equal(chartExplanation.image,false);
  assert.deepEqual(chartExplanation.data.scoring,probe.data.scoring);
  assert.equal(probe.data.scoring.criteria[0].criterion,"TA");

  const essay = (await post(learner,"/essays",{questionVersionId:"q3-v1",mode:"practice"})).data;
  async function submit(text,expectedRevision) {
    const draft = await api(s.url,"/essays/"+essay.id+"/draft",{actor:learner,method:"PATCH",body:{text,outline:"",expectedRevision}});
    assert.equal(draft.status,200);
    const result = await post(learner,"/essays/"+essay.id+"/versions",{draftRevision:expectedRevision+1},randomUUID());
    assert.equal(result.status,201);
    return result.data.id;
  }
  const v1 = await submit(essayText,0);
  const job = await post(learner,"/ai/evaluations",{essayVersionId:v1});
  const evaluation = await waitFor(s,learner,job.data.jobId,"completed");
  assert.match(calls[2].system,/each part of this particular question/);
  assert.match(calls[2].data.prompt,/Discuss both views/);
  assert.equal(calls[2].data.text,essayText);
  assert.equal(evaluation.scoring.criteria[0].criterion,"TR");
  assert.deepEqual(calls[3].data.scoring,evaluation.scoring);

  const v2 = await submit(essayText+" Classroom discussions also help.",1);
  for (const [index,version] of [v1,v2].entries()) {
    const chat = await post(learner,"/conversations",{essayId:essay.id,essayVersionId:version});
    const message = await post(learner,"/conversations/"+chat.data.id+"/messages",{text:"Why did V1 receive this score?",selectedText:essayText},randomUUID());
    await waitFor(s,learner,message.data.jobId,"completed");
    const call = calls.at(-1);
    assert.equal(call.stage,"chat");
    assert.match(call.system,/another version/);
    assert.equal(call.data.selectedText,essayText);
    assert.deepEqual(call.data.submittedVersion,{id:version,number:index+1,aiScores:index===0 ? evaluation.scoring : null});
  }
});

