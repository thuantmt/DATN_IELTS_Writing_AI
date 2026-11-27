const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { startServer, registerLearner, api } = require("./harness.cjs");

test("Support context, private screenshot download and one-time resolution audit", async t => {
  const { url, db } = await startServer(t);
  const reporter = await registerLearner(url);
  const other = await registerLearner(url);
  const admin = await registerLearner(url);
  await db.user.update({where:{id:admin.id},data:{role:"admin"}});
  const job = await db.aiJob.create({data:{
    ownerId:reporter.id, operationKey:randomUUID(), requestHash:randomUUID(), kind:"chat",
    status:"failed", stage:"chat", input:{}, model:"local-fixture", providerBase:"http://localhost",
    rubricVersion:"test", promptVersion:"test",
  }});
  const context = await api(url,"/support-context",{actor:reporter});
  assert.equal(context.status,200);
  assert.ok(context.data.jobs.some(x=>x.id===job.id));
  assert.ok(context.data.questions.some(x=>x.id==="q1"));
  assert.ok(!context.data.questions.some(x=>x.id==="q4"));
  assert.ok(!(await api(url,"/support-context",{actor:other})).data.jobs.some(x=>x.id===job.id));
  const post=(body,actor=reporter)=>api(url,"/support-tickets",{method:"POST",actor,body});
  assert.equal((await post({text:"Private job",jobId:job.id},other)).status,404);
  assert.equal((await post({text:"Private question",questionId:"q4"})).status,404);
  assert.equal((await post({text:"Invalid upload",attachment:{name:"picture.png",mime:"image/png",data:"dGVzdA=="}})).status,400);
  const bytes=readFileSync(join(__dirname,"../src/writing/assets/renewables.png"));
  const created=await post({text:"Mất phản hồi",questionId:"q1",jobId:job.id,
    attachment:{name:"chart.png",mime:"image/png",data:bytes.toString("base64")}});
  assert.equal(created.status,201,created.error?.message);
  assert.equal(created.data.jobId,job.id);
  assert.deepEqual(created.data.attachment,{name:"chart.png",mime:"image/png"});
  const id=created.data.id;
  const download=actor=>fetch(url+"/support-tickets/"+id+"/attachment",{headers:actor?{Cookie:actor.cookie}:{}});
  const ownerFile=await download(reporter);
  assert.equal(ownerFile.status,200);assert.match(ownerFile.headers.get("content-disposition"),/^attachment;/);
  assert.deepEqual(Buffer.from(await ownerFile.arrayBuffer()),bytes);
  assert.equal((await download(admin)).status,200);assert.equal((await download(other)).status,404);
  assert.equal((await download(null)).status,401);
  const resolve=actor=>api(url,"/admin/support-tickets/"+id+"/resolve",{method:"POST",actor,body:{}});
  assert.equal((await resolve(reporter)).status,403);
  const done=await resolve(admin);
  assert.equal(done.data.resolvedBy.id,admin.id);assert.ok(done.data.resolvedAt);
  assert.equal((await resolve(admin)).data.resolvedAt,done.data.resolvedAt);
  assert.equal(await db.creditLedger.count({where:{grant:{learnerId:reporter.id}}}),0);
});
