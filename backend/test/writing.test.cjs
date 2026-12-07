const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { startServer, registerLearner, api, essayWithWords } = require('./harness.cjs');

function saveAiScore(db, ownerId, essayVersionId, task, score) {
  const scores = Array.isArray(score) ? score : Array(4).fill(score);
  const criteria = [task === 'Task 1' ? 'TA' : 'TR','CC','LR','GRA'].map((criterion, index) => ({criterion, score:scores[index]}));
  return db.aiJob.create({data:{ownerId, essayVersionId,
    operationKey:randomUUID(), requestHash:'fixture', kind:'evaluation', status:'completed', stage:'explanation',
    input:{}, model:'fixture', providerBase:'fixture', promptVersion:'fixture', rubricVersion:'fixture',
    scoring:{criteria}}});
}

test('Progress keeps the latest submitted version and independent AI and published teacher scores', async t => {
  const {db, url} = await startServer(t);
  const learner = await registerLearner(url);
  const other = await registerLearner(url);
  const read = async (actor = learner) => {
    const response = await api(url, '/me/progress', {actor});
    assert.equal(response.status, 200);
    return response.data;
  };
  const essay = await db.essay.create({data:{learnerId:learner.id, questionVersionId:'q1-v1', mode:'practice'}});
  const submit = versionNo => db.essayVersion.create({data:{essayId:essay.id, versionNo,
    draftRevision:versionNo, text:'Test version ' + versionNo, contentHash:randomUUID()}});
  const v1 = await submit(1);
  const product = await db.product.findUniqueOrThrow({where:{kind:'single'}});
  const order = await db.order.create({data:{learnerId:learner.id, productId:product.id, key:randomUUID(),
    title:product.title, kind:'single', credits:2, status:'confirmed',
    grant:{create:{learnerId:learner.id, kind:'single', issued:2, remaining:0}}}, include:{grant:true}});
  const teacher = await registerLearner(url);
  await db.user.update({where:{id:teacher.id},data:{role:'teacher'}});
  const review = (version, published, score) => db.reviewRequest.create({data:{learnerId:learner.id,
    essayVersionId:version.id, assignedTeacherId:teacher.id, creditGrantId:order.grant.id, key:randomUUID(),
    task:'Task 2', status:published ? 'returned' : 'marking', dueAt:new Date(),
    evaluation:{create:{scores:Array(4).fill(score), evidence:'Test', note:'fixture', suggestion:'fixture',
      publishedAt:published ? new Date() : null}}}});
  const ai = (version, score) => saveAiScore(db, learner.id, version.id, 'Task 2', score);

  const v2 = await submit(2);
  const pending = await read();
  assert.deepEqual(pending.points, []);

  await review(v1, true, 7);
  const draftReview = await review(v2, false, 9);
  await ai(v1, 6);
  const check = async (aiVersion, aiScore) => {
    const result = await read();
    assert.deepEqual(result.points.map(p => [p.source,p.id,p.versionId,p.versionNo,p.scores[0],p.createdAt]), [
      ['AI',essay.id,aiVersion.id,aiVersion.versionNo,aiScore,aiVersion.createdAt.toISOString()],
      ['Giảng viên',essay.id,v1.id,1,7,v1.createdAt.toISOString()]
    ]);
    assert.deepEqual(result.examBands, []);
  };
  await check(v1, 6);
  assert.equal(pending.submissions.length, 1);
  assert.equal(pending.submissions[0].essayId, essay.id);
  assert.deepEqual(pending.submissions[0].latestSubmittedVersion, {id:v2.id, versionNo:2});
  await ai(v2, 8);
  // An older version's delayed result arrives after V2.
  await ai(v1, 5);
  await check(v2, 8);
  await db.$transaction([
    db.teacherEvaluation.update({where:{reviewId:draftReview.id}, data:{publishedAt:new Date()}}),
    db.reviewRequest.update({where:{id:draftReview.id}, data:{status:'returned', returnedAt:new Date()}})
  ]);
  const published = (await read()).points.find(point => point.source === 'Giảng viên');
  assert.deepEqual([published.versionId, published.scores[0]], [v2.id, 9]);
  const outsider = await read(other);
  assert.deepEqual(outsider.submissions, []);
  assert.deepEqual(outsider.points, []);
});

test('MySQL persists separate attempts, drafts, optimistic revisions and immutable versions across restart',async t=>{
  const server=await startServer(t);
  const A=await registerLearner(server.url),B=await registerLearner(server.url);
  const call=(path,actor,method='GET',body,key)=>api(server.url,path,{actor,method,body,key});
  const fixture=await call('/questions/q1',A);
  assert.equal(fixture.status,200,JSON.stringify(fixture.error));
  const q=fixture.data;
  assert.equal(q.questionId,'q1');
  assert.equal((await call('/questions/q4',A)).status,404);
  assert.equal((await call('/questions/q2',A)).data.imageUrl.startsWith('data:image/png;base64,'),true);
  async function create(actor){
    const r=await call('/essays',actor,'POST',{questionVersionId:q.id,mode:'practice'});
    assert.equal(r.status,201,JSON.stringify(r.error));return r.data.id;
  }
  const aid=await create(A),bid=await create(B);
  assert.notEqual(aid,bid);
  assert.notEqual(await create(A),aid);
  const base='/essays/'+aid;
  const save=(actor,text,expectedRevision)=>call(base+'/draft',actor,'PATCH',{text,outline:'Outline saved separately',expectedRevision});
  assert.equal((await save(B,'not mine',0)).status,404);
  const responses=await Promise.all([save(A,'First draft from tab one',0),save(A,'First draft from tab two',0)]);
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
  const first=responses.find(r=>r.status===200).data;
  assert.equal(first.revision,1);
  const key=randomUUID();
  const snapshots=await Promise.all([1,2].map(()=>call(base+'/versions',A,'POST',{draftRevision:1},key)));
  assert.deepEqual(snapshots.map(r=>r.status),[201,201],JSON.stringify(snapshots.map(r=>r.error)));
  assert.equal(snapshots[0].data.id,snapshots[1].data.id);
  const v1=snapshots[0].data;
  assert.equal((await call(base+'/versions',A,'POST',{draftRevision:2},key)).status,409);
  assert.equal((await save(A,'Revised text',1)).status,200);
  const v2=(await call(base+'/versions',A,'POST',{draftRevision:2,parentVersionId:v1.id},randomUUID())).data;
  assert.equal(v2.versionNo,2);assert.equal(v2.parentVersionId,v1.id);
  assert.equal((await call('/essay-versions/'+v1.id,A)).data.text,first.text);
  assert.equal((await call('/essay-versions/'+v1.id,B)).status,404);
  assert.equal((await call(base+'/versions',B)).status,404);
  assert.ok((await call('/essays',B)).data.items.every(e=>e.id!==aid));
  await server.restart();
  assert.equal((await call(base,B)).status,404);
  // A new cookie jar logs in to the restarted process from scratch.
  const login=await call('/auth/login',undefined,'POST',{email:A.email,password:A.password});
  assert.equal(login.status,200);
  const cookie=login.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
  const otherBrowser={...A,cookie,csrf:cookie.match(/wp_csrf=([^;]+)/)[1]};
  const persisted=await call(base,otherBrowser);
  assert.equal(persisted.status,200);
  assert.equal(persisted.data.draft.text,'Revised text');
  assert.equal(persisted.data.draft.outline,'Outline saved separately');
  assert.deepEqual(persisted.data.versions.map(v=>v.versionNo),[2,1]);
});

test('A shared 60-minute assessment locks server-saved content at expiry and refuses changes after hand-in',async t=>{
  const s=await startServer(t),actor=await registerLearner(s.url);
  const call=(path,method='GET',body)=>api(s.url,path,{actor,method,body});
  const start=await call('/assessment-sessions','POST',{purpose:'entry',tasks:['Task 1','Task 2']});
  assert.equal(start.status,201,JSON.stringify(start.error));const session=start.data;
  assert.ok(Math.abs(Date.parse(session.deadline)-Date.parse(session.startedAt)-3600000)<5000);
  assert.equal(session.essays.length,2);
  const id=session.essays[0].id;
  const stored=await call('/essays/'+id+'/draft','PATCH',{text:'Saved before timeout',outline:'',expectedRevision:0});
  assert.equal(stored.status,200);
  assert.equal((await call('/essays/'+id)).data.assessmentSession.deadline,session.deadline);
  // Move only this test session's deadline. The application still uses its server clock.
  await s.db.assessmentSession.update({where:{id:session.id},data:{deadline:new Date(Date.now()-1)}});
  assert.equal((await call('/essays/'+id+'/draft','PATCH',{text:'Late change',outline:'',expectedRevision:1})).status,409);
  const closed=await call('/essays/'+id);
  assert.ok(closed.data.assessmentSession.submittedAt);
  assert.equal(closed.data.writable,false);
  assert.equal(closed.data.versions.length,1);
  const versions=await call('/essays/'+id+'/versions');
  assert.equal(versions.data[0].text,'Saved before timeout');
  const repeat=await call('/assessment-sessions/'+session.id+'/submit','POST',{});
  assert.deepEqual(repeat.data.essays.map(e=>e.versions.length).sort(),[0,1]);
  const progress=await call('/me/progress');
  assert.deepEqual(progress.data.examBands,[]);
  assert.equal(progress.data.assessmentCount,1);
  const periodic=await call('/assessment-sessions','POST',{purpose:'periodic',tasks:['Task 1','Task 2']});
  assert.equal(periodic.status,201,JSON.stringify(periodic.error));
  const used=new Set(session.essays.map(e=>e.questionVersion.questionId));
  assert.ok(periodic.data.essays.every(e=>!used.has(e.questionVersion.questionId)));

  for (const essay of periodic.data.essays) {
    const saved = await call('/essays/'+essay.id+'/draft','PATCH',{text:essayWithWords(50),outline:'',expectedRevision:0});
    assert.equal(saved.status, 200);
  }
  const submitted = await call('/assessment-sessions/'+periodic.data.id+'/submit','POST',{});
  assert.equal(submitted.status, 201);
  await s.restart();
  const unavailable = (await call('/me/progress')).data.assessmentEvaluations.find(exam=>exam.sessionId===periodic.data.id);
  assert.deepEqual(unavailable.tasks.map(task=>task.status),['unavailable','unavailable']);
  assert.equal(await s.db.aiJob.count({where:{ownerId:actor.id}}),0);
  for (const essay of submitted.data.essays) {
    const task = essay.questionVersion.task;
    await saveAiScore(s.db, actor.id, essay.versions[0].id, task, task === 'Task 1' ? 6 : 7);
  }
  const scored = (await call('/me/progress')).data;
  assert.deepEqual(scored.examBands.map(exam => [exam.sessionId, exam.estimatedBand]), [[periodic.data.id, 6.5]]);
  assert.equal(scored.points.length, 2);
  assert.ok(scored.points.every(point => point.mode === 'test'));
});

test('Writing bands round each Task before weighting, using only the AI scores from the same assessment', async t => {
  const {db,url}=await startServer(t);
  const learner=await registerLearner(url);
  const teacher=await registerLearner(url);
  await db.user.update({where:{id:teacher.id},data:{role:'teacher'}});
  const product=await db.product.findUniqueOrThrow({where:{kind:'single'}});
  const order=await db.order.create({data:{learnerId:learner.id,productId:product.id,key:randomUUID(),
    title:product.title,kind:'single',credits:1,status:'confirmed',
    grant:{create:{learnerId:learner.id,kind:'single',issued:1,remaining:0}}},include:{grant:true}});

  const now=new Date();
  const session=(purpose)=>db.assessmentSession.create({data:{learnerId:learner.id,purpose,deadline:now,submittedAt:now}});
  const entry=await session('entry');
  const periodic=await session('periodic');
  const weekly=await session('weekly');
  async function submit(task, assessmentSession) {
    const essay=await db.essay.create({data:{learnerId:learner.id,questionVersionId:task==='Task 1'?'q2-v1':'q1-v1',
      mode:assessmentSession?'test':'practice',assessmentSessionId:assessmentSession?.id}});
    return db.essayVersion.create({data:{essayId:essay.id,versionNo:1,draftRevision:1,text:'Assessment fixture',contentHash:randomUUID()}});
  }
  const entryTask2=await submit('Task 2',entry);
  await saveAiScore(db,learner.id,(await submit('Task 1',entry)).id,'Task 1',[5.5,5.5,6,6]);
  const periodicTask1=await submit('Task 1',periodic);
  await saveAiScore(db,learner.id,(await submit('Task 2',periodic)).id,'Task 2',[5.5,5.5,6,6]);
  await saveAiScore(db,learner.id,(await submit('Task 2')).id,'Task 2',9);
  for(const task of ['Task 1','Task 2']) {
    await saveAiScore(db,learner.id,(await submit(task,weekly)).id,task,9);
  }
  await db.reviewRequest.create({data:{learnerId:learner.id,essayVersionId:entryTask2.id,task:'Task 2',
    assignedTeacherId:teacher.id,creditGrantId:order.grant.id,key:randomUUID(),status:'returned',dueAt:now,returnedAt:now,
    evaluation:{create:{scores:[9,9,9,9],evidence:entryTask2.text,note:'Fixture',suggestion:'Fixture',publishedAt:now}}}});

  async function bands() {
    const response=await api(url,'/me/progress',{actor:learner});
    assert.equal(response.status,200);
    return Object.fromEntries(response.data.examBands.map(exam=>[exam.sessionId,exam.estimatedBand]));
  }
  assert.deepEqual(await bands(),{});
  await saveAiScore(db,learner.id,entryTask2.id,'Task 2',[6,6,6.5,6.5]);
  assert.deepEqual(await bands(),{[entry.id]:6.5});
  await saveAiScore(db,learner.id,periodicTask1.id,'Task 1',5.5);
  assert.deepEqual(await bands(),{[entry.id]:6.5,[periodic.id]:6});
});

test('Practice recommendations require evidence from different questions; comparison keeps score sources and modes separate',async t=>{
  const s=await startServer(t),actor=await registerLearner(s.url);
  const call=(path,method='GET',body,key)=>api(s.url,path,{actor,method,body,key});
  const evaluateFixture=async version=>{
    // This exercises aggregation from persisted, validated-shape results; it does not call/model-test an AI provider.
    await s.db.aiJob.create({data:{ownerId:actor.id,essayVersionId:version.id,operationKey:randomUUID(),requestHash:'fixture',kind:'evaluation',status:'completed',stage:'explanation',input:{},model:'fixture',providerBase:'fixture',promptVersion:'fixture',rubricVersion:'fixture',
      scoring:{criteria:['TR','CC','LR','GRA'].map(criterion=>({criterion,score:6,evidence:'Test phrase',reason:'test'}))},
      explanation:{summary:'Fixture',priorities:[{code:'development',evidence:'Test phrase',suggestion:'Add a concrete example.'}]}}});
  };
  const write=async(essayId,revision)=>{
    const save=await call('/essays/'+essayId+'/draft','PATCH',{expectedRevision:revision,text:'Test phrase '+revision,outline:''});
    assert.equal(save.status,200);
    const v=await call('/essays/'+essayId+'/versions','POST',{draftRevision:save.data.revision},randomUUID());
    assert.equal(v.status,201);await evaluateFixture(v.data);
  };
  const create=async q=>(await call('/essays','POST',{questionVersionId:q})).data.id;
  const first=await create('q1-v1');
  await write(first,0);await write(first,1);
  let p=(await call('/me/progress')).data;
  assert.deepEqual(p.repeatedIssues,[]);
  assert.deepEqual(p.recommendations,[]);
  assert.equal(p.points.length,1);
  const second=await create('q3-v1');await write(second,0);
  await call('/essays/'+first+'/draft','PATCH',{expectedRevision:2,text:'Pending revision',outline:''});
  const pending = await call('/essays/'+first+'/versions','POST',{draftRevision:3},randomUUID());
  assert.equal(pending.status,201);
  p=(await call('/me/progress')).data;
  assert.equal(p.repeatedIssues.length,1);
  assert.equal(p.repeatedIssues[0].examples.length,2);
  assert.equal(p.recommendations[0].focus,'Add a concrete example.');
  assert.equal(p.recommendations[0].next.task,'Task 2');
  assert.ok(!['q1','q3'].includes(p.recommendations[0].next.questionId));
  assert.equal(p.assessmentCount,0);
  assert.ok(p.points.every(point=>point.source==='AI' && point.mode==='practice'));
  assert.deepEqual(p.examBands,[]);
});
