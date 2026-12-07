const test=require("node:test");
const assert=require("node:assert/strict");
const {randomUUID}=require("node:crypto");
const {startServer,registerLearner,login,api}=require("./harness.cjs");
const {SMTPServer}=require("smtp-server");
const {once}=require("node:events");
const {spawnSync}=require("node:child_process");

test("Local admin password reset preserves the account and revokes previous access", async t => {
  const {url, db} = await startServer(t);
  const account = await registerLearner(url);
  const password = randomUUID();
  const reset = () => spawnSync(process.execPath, ["dist/auth/bootstrap.js", "--reset-password"], {
    env: {...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL, WRITEPATH_DEV_DB: "writepath_test",
      WRITEPATH_ADMIN_EMAIL: account.email, WRITEPATH_ADMIN_PASSWORD: password},
    encoding: "utf8"
  });
  assert.equal(reset().status, 1);
  assert.equal((await login(url, account.email, account.password)).id, account.id);
  await db.user.update({where: {id: account.id}, data: {role: "admin"}});
  await db.passwordReset.create({data: {userId: account.id, tokenHash: randomUUID(), expiresAt: new Date(Date.now() + 60000)}});
  const result = reset();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(await db.passwordReset.count({where: {userId: account.id}}), 0);
  assert.equal((await api(url, "/me", {actor: account})).status, 401);
  assert.equal((await api(url, "/auth/login", {method: "POST", body: {email: account.email, password: account.password}})).status, 401);
  const actor = await login(url, account.email, password);
  assert.equal(actor.id, account.id);
  assert.equal((await api(url, "/me", {actor})).data.role, "admin");
});

test("Public signup, cookie sessions, permissions, lock, logout and missing SMTP",async t=>{
  const {url,db}=await startServer(t);
  const email=randomUUID()+"@writepath.test",password=randomUUID();
  const body={displayName:"Người học",email:email.toUpperCase(),password,confirmPassword:password,role:"admin"};
  const registered=await api(url,"/auth/register",{method:"POST",body});
  assert.equal(registered.status,201,registered.error?.message);assert.equal(registered.data.role,"learner");
  assert.equal(registered.data.email,email);assert.equal("passwordHash" in registered.data,false);
  assert.equal((await api(url,"/auth/register",{method:"POST",body:{...body,email}})).status,409);
  const actor=await login(url,email,password);
  assert.equal((await api(url,"/me",{actor})).data.id,registered.data.id);
  assert.equal((await api(url,"/admin/users",{actor})).status,403);
  const bad=await api(url,"/auth/login",{method:"POST",body:{email,password:"invalid-password"}});
  const absent=await api(url,"/auth/login",{method:"POST",body:{email:"unknown@example.org",password}});
  assert.equal(bad.status,401);assert.deepEqual(bad.error,absent.error);
  assert.equal((await api(url,"/auth/logout",{method:"POST",actor:{...actor,csrf:"wrong"}})).status,403);
  assert.equal((await api(url,"/auth/logout",{method:"POST",actor})).status,200);
  assert.equal((await api(url,"/me",{actor})).status,401);
  const admin=await registerLearner(url);await db.user.update({where:{id:admin.id},data:{role:"admin"}});
  const previous=await login(url,email,password);
  assert.equal((await api(url,"/admin/users/"+actor.id,{method:"PATCH",actor:admin,body:{active:false,reason:"Test lock"}})).status,200);
  assert.equal((await api(url,"/me",{actor:previous})).status,401);
  assert.equal(await db.session.count({where:{userId:actor.id}}),0);
  assert.equal((await api(url,"/auth/password-reset",{method:"POST",body:{email}})).status,503);
});

test("Changing your password verifies the current one and revokes sessions and reset links atomically", async t => {
  const { url, db } = await startServer(t);
  const account = await registerLearner(url);
  const otherSession = await login(url, account.email, account.password);
  const nextPassword = randomUUID();
  const competingPassword = randomUUID();
  const resetToken = randomUUID().replaceAll("-", "").repeat(2);
  const { digest } = require("../dist/auth/password");
  await db.passwordReset.create({ data: {
    userId: account.id, tokenHash: digest(resetToken), expiresAt: new Date(Date.now() + 60000),
  } });

  const body = { currentPassword: account.password, password: nextPassword, confirmPassword: nextPassword };
  const change = (actor, input = body) => api(url, "/me/password", { method: "POST", actor, body: input });
  assert.equal((await change(undefined)).status, 401);
  assert.equal((await change({ ...account, csrf: "wrong" })).status, 403);
  const wrong = await change(account, { ...body, currentPassword: "incorrect" });
  assert.equal(wrong.status, 400);
  assert.ok(wrong.error.fields.currentPassword);
  const mismatch = await change(account, { ...body, confirmPassword: "different" });
  assert.equal(mismatch.status, 400);
  assert.ok(mismatch.error.fields.confirmPassword);
  const short = await change(account, { ...body, password: "short", confirmPassword: "short" });
  assert.equal(short.status, 400);
  assert.ok(short.error.fields.password);
  const same = await change(account, { ...body, password: account.password, confirmPassword: account.password });
  assert.equal(same.status, 400);
  assert.ok(same.error.fields.password);
  assert.equal((await api(url, "/me", { actor: otherSession })).status, 200);

  const [first, second] = await Promise.all([
    change(account),
    change(otherSession, { ...body, password: competingPassword, confirmPassword: competingPassword }),
  ]);
  assert.deepEqual([first.status, second.status].sort(), [200, 401]);
  const winner = first.status === 200 ? first : second;
  assert.equal(winner.data.updated, true);
  assert.ok(winner.headers.getSetCookie().some(cookie => cookie.startsWith("wp_session=;")));
  assert.ok(winner.headers.getSetCookie().some(cookie => cookie.startsWith("wp_csrf=;")));
  assert.equal((await api(url, "/me", { actor: account })).status, 401);
  assert.equal((await api(url, "/me", { actor: otherSession })).status, 401);
  assert.equal(await db.passwordReset.count({ where: { userId: account.id } }), 0);
  assert.equal((await api(url, "/auth/password-reset/confirm", { method: "POST",
    body: { token: resetToken, password: nextPassword, confirmPassword: nextPassword } })).status, 400);
  assert.equal((await api(url, "/auth/login", { method: "POST",
    body: { email: account.email, password: account.password } })).status, 401);
  const signedIn = await login(url, account.email, first.status === 200 ? nextPassword : competingPassword);
  assert.equal(signedIn.id, account.id);
});

test("SMTP local delivers an expiring single-use link and changing the password revokes other sessions",async t=>{
  const inbox=[];
  const smtp=new SMTPServer({
    authOptional:true,disabledCommands:["AUTH","STARTTLS"],logger:false,
    onData(stream,_session,done){
      let mail="";
      stream.setEncoding("utf8").on("data",part=>mail+=part);
      stream.on("end",()=>{inbox.push(mail);done();});
    }
  });
  smtp.listen(0,"127.0.0.1");await once(smtp.server,"listening");
  t.after(()=>new Promise(resolve=>smtp.close(resolve)));
  const {url,db}=await startServer(t,{SMTP_HOST:"127.0.0.1",SMTP_PORT:String(smtp.server.address().port),SMTP_SECURE:"false",SMTP_USER:"",SMTP_FROM:"writepath@writepath.test"});
  const account=await registerLearner(url);
  async function requestReset(){
    assert.equal((await api(url,"/auth/password-reset",{method:"POST",body:{email:account.email}})).status,200);
    const raw=inbox.at(-1);
    const body=raw.split(/\r?\n\r?\n/).slice(1).join("\n\n");
    const text=/Content-Transfer-Encoding: base64/i.test(raw)?Buffer.from(body,"base64").toString("utf8"):body.replace(/=\r?\n/g,"").replace(/=3D/gi,"=");
    const token=text.match(/https?:\/\/[^\s#?]+\/reset-password\?token=([a-f0-9]{64})/);
    assert.ok(token,"expected a one-use link in the delivered message");return token[1];
  }
  const newPassword=randomUUID();
  const reset=token=>api(url,"/auth/password-reset/confirm",{method:"POST",body:{token,password:newPassword,confirmPassword:newPassword}});
  const expired=await requestReset();
  await db.passwordReset.updateMany({where:{userId:account.id},data:{expiresAt:new Date(Date.now()-1000)}});
  assert.equal((await reset(expired)).status,400);
  const fresh=await requestReset();
  const results=await Promise.all([reset(fresh),reset(fresh)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);
  assert.equal((await api(url,"/me",{actor:account})).status,401);
  assert.equal((await login(url,account.email,newPassword)).id,account.id);
});

