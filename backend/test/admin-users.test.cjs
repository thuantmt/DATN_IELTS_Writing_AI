const test = require("node:test");
const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
const {startServer, registerLearner, login, api} = require("./harness.cjs");

test("Admin creates, edits and deletes accounts while preserving linked records and audit history", async t => {
  const {url, db} = await startServer(t);
  const admin = await registerLearner(url);
  const learner = await registerLearner(url);
  await db.user.update({where: {id: admin.id}, data: {role: "admin"}});
  const email = randomUUID() + "@example.org";
  const password = randomUUID();
  const body = {email: email.toUpperCase(), displayName: " Teacher ", role: "teacher", password, confirmPassword: password};
  const users = "/admin/users";
  const reason = "Cập nhật hồ sơ";
  const call = (method, path, data, actor = admin) => api(url, path, {method, actor, body: data});
  for (const [method, path, data] of [
    ["POST", users, body], ["PATCH", users + "/" + learner.id, {displayName:"Edited", reason}],
    ["DELETE", users + "/" + learner.id]
  ]) {
    assert.equal((await call(method, path, data, learner)).status, 403);
  }
  for (const invalid of [{role:"admin"}, {password:"short"}, {email:"invalid"}, {displayName:" "}]) {
    assert.equal((await call("POST", users, {...body,...invalid})).status, 400);
  }
  const created = await call("POST", users, body);
  assert.equal(created.status, 201, created.error?.message);
  const {id} = created.data;
  assert.deepEqual(created.data, {id, email, displayName:"Teacher", role:"teacher", active:true});
  assert.equal((await call("POST", users, body)).status, 409);
  const path = users + "/" + id;
  const originalSession = await login(url, email, password);
  const search="/admin/accounts?q="+encodeURIComponent(email);
  assert.equal((await call("GET",search+"&role=teacher")).data.total,1);
  assert.equal((await call("GET",search+"&role=learner")).data.total,0);
  assert.equal((await call("GET",search+"&role=admin")).data.total,0);
  assert.equal((await call("GET",search+"&role=teacher",undefined,originalSession)).status,403);
  assert.equal((await call("GET",path,undefined,learner)).status,403);
  const own=await call("GET","/me/profile?id="+learner.id,undefined,originalSession);
  assert.equal(own.data.id,id);
  assert.deepEqual(own.data.groups,[]);
  assert.deepEqual(own.data.permissions,[]);
  const student=(await call("GET",users+"/"+learner.id)).data;
  assert.equal(student.singleCredits,0);
  assert.equal(student.courseCredits,0);
  assert.deepEqual(student.enrollments,[]);
  for (const invalid of [{role:"admin"}, {email:""}, {displayName:null}, {passwordHash:"invalid"}]) {
    assert.equal((await call("PATCH", path, {...invalid,reason})).status, 400);
  }
  assert.equal((await call("PATCH", path, {email:admin.email,reason})).status, 409);
  const changedEmail = randomUUID() + "@example.org";
  await db.passwordReset.create({data:{userId:id,tokenHash:randomUUID(),expiresAt:new Date(Date.now()+60000)}});
  const edited = await call("PATCH", path, {email:changedEmail,displayName:"Updated",reason});
  assert.deepEqual(edited.data, {...created.data,email:changedEmail,displayName:"Updated"});
  assert.equal((await api(url, "/me", {actor:originalSession})).status, 401);
  assert.equal(await db.passwordReset.count({where:{userId:id}}), 0);
  assert.deepEqual((await db.user.findUnique({where:{id},select:{displayName:true,email:true}})),
    {displayName:"Updated",email:changedEmail});
  const newSession = await login(url, changedEmail, password);
  assert.equal((await call("DELETE", path)).status, 200);
  assert.equal(await db.user.findUnique({where:{id}}), null);
  assert.equal(await db.accountEvent.count({where:{subjectId:id}}), 3);
  assert.equal((await api(url, "/me", {actor:newSession})).status, 401);
  assert.equal((await call("DELETE", path)).status, 404);
  assert.equal((await call("PATCH", path, {active:false,reason})).status, 404);
  assert.equal((await call("DELETE", users + "/" + admin.id)).status, 409);
  const assessment = await db.assessmentSession.create({data:{learnerId:learner.id,purpose:"initial",deadline:new Date()}});
  assert.equal((await call("DELETE", users + "/" + learner.id)).status, 409);
  assert.ok(await db.assessmentSession.findUnique({where:{id:assessment.id}}));
  assert.equal((await api(url, "/me", {actor:learner})).status, 200);
});
