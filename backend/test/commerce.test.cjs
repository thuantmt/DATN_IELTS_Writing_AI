const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { startServer, registerLearner, api, essayWithWords } = require("./harness.cjs");

test("Simulated payments capture prices and issue each purchase once", async t => {
  const {url, db} = await startServer(t);
  const actor = await registerLearner(url);
  const products = (await api(url, "/products")).data;
  const single = products.find(p => p.kind === "single");
  const course = products.find(p => p.kind === "course");
  const buy = (product, paymentMethodId, key, amountVnd = product.priceVnd) =>
    api(url, "/orders", {actor, method: "POST", key, body: {productId: product.id, paymentMethodId, amountVnd, contactName: "Nguyễn Minh", contactEmail: "minh@example.test"}});
  const key = randomUUID();
  assert.equal((await buy(single, "unknown", key)).status, 400);
  assert.equal((await buy(single, "demo_bank", key, 1)).status, 409);
  const pair = await Promise.all([buy(single, "demo_bank", key), buy(single, "demo_bank", key)]);
  assert.deepEqual(pair.map(r => r.status), [201, 201]);
  assert.equal(pair[0].data.id, pair[1].data.id);
  const receiptPath = "/orders/" + pair[0].data.id;
  const receipt = (await api(url, receiptPath, {actor})).data;
  assert.equal(receipt.contactName, "Nguyễn Minh");
  assert.equal(receipt.contactEmail, "minh@example.test");
  assert.equal(receipt.paymentMethod.label, "Chuyển khoản ngân hàng");
  const outsider = await registerLearner(url);
  assert.equal((await api(url, receiptPath, {actor: outsider})).status, 404);
  assert.equal(pair[0].data.amountVnd, 50000);
  assert.equal((await buy(single, "demo_momo", key)).status, 409);
  assert.equal((await buy(single, "demo_momo", randomUUID())).status, 201);
  const enrolled = await buy(course, "demo_momo", randomUUID());
  assert.equal(enrolled.data.amountVnd, 499000);
  assert.equal(enrolled.data.status, "confirmed");
  assert.equal((await buy(course, "demo_bank", randomUUID())).status, 409);
  const grants = await db.creditGrant.findMany({where: {learnerId: actor.id}});
  assert.deepEqual(grants.map(g => [g.kind, g.remaining]).sort(), [["course", 2], ["single", 1], ["single", 1]]);
  assert.equal(await db.enrollment.count({where: {learnerId: actor.id}}), 1);
  const profile=(await api(url,"/me/profile",{actor})).data;
  assert.equal(profile.singleCredits,2);
  assert.equal(profile.courseCredits,2);
  assert.equal(profile.enrollments[0].group.courseTitle,"Writing Foundation");
});

test("Course credits wait for the group's eligible teacher without debiting on rejection", async t => {
  const {url,db}=await startServer(t);
  const learner=await registerLearner(url);
  const alternate=await registerLearner(url);
  const teacher=await registerLearner(url);
  await db.user.update({where:{id:alternate.id},data:{role:"teacher",permissions:{create:{task:"Task 2",mark:true}}}});
  await db.user.update({where:{id:teacher.id},data:{role:"teacher",permissions:{create:{task:"Task 1",mark:true}}}});
  const group=await db.courseGroup.create({data:{name:"Fixture review group",courseTitle:"Writing"}});
  const product=await db.product.findUniqueOrThrow({where:{kind:"course"}});
  const expiresAt=new Date(Date.now()+86_400_000);
  const order=await db.order.create({data:{learnerId:learner.id,productId:product.id,key:randomUUID(),title:product.title,
    kind:"course",status:"confirmed",credits:1,groupId:group.id,
    enrollment:{create:{learnerId:learner.id,groupId:group.id,expiresAt}},
    grant:{create:{learnerId:learner.id,kind:"course",task:"Task 2",issued:1,remaining:1,expiresAt}}},include:{grant:true}});
  const essay=await db.essay.create({data:{learnerId:learner.id,questionVersionId:"q1-v1",mode:"practice"}});
  const version=await db.essayVersion.create({data:{essayId:essay.id,versionNo:1,draftRevision:1,text:essayWithWords(50),contentHash:randomUUID()}});
  const key=randomUUID();
  const send=()=>api(url,"/review-requests",{actor:learner,method:"POST",key,
    body:{essayVersionId:version.id,creditGrantId:order.grant.id}});
  async function reject(reason) {
    for(let attempt=0;attempt<2;attempt++) {
      const response=await send();
      assert.equal(response.status,422,JSON.stringify(response.data));
      assert.equal(response.error.code,"COURSE_TEACHER_UNAVAILABLE");
      assert.match(response.error.message,reason);
      assert.match(response.error.message,/giữ nguyên/);
    }
    assert.equal(await db.reviewRequest.count({where:{essayVersionId:version.id}}),0);
    assert.equal(await db.creditLedger.count({where:{grantId:order.grant.id}}),0);
    assert.equal((await db.creditGrant.findUniqueOrThrow({where:{id:order.grant.id}})).remaining,1);
  }
  await reject(/chưa có giảng viên phụ trách/);
  await db.courseGroup.update({where:{id:group.id},data:{teacherId:teacher.id}});
  await reject(/chưa thể chấm Task 2/);
  await db.user.update({where:{id:teacher.id},data:{active:false,permissions:{create:{task:"Task 2",mark:true}}}});
  await reject(/chưa thể chấm Task 2/);
  await db.user.update({where:{id:teacher.id},data:{active:true}});
  const accepted=await send();
  assert.equal(accepted.status,201,JSON.stringify(accepted.error));
  assert.equal(accepted.data.assignedTeacherId,teacher.id);
  await db.user.update({where:{id:teacher.id},data:{active:false}});
  assert.equal((await send()).data.id,accepted.data.id);
  assert.equal(await db.creditLedger.count({where:{grantId:order.grant.id,delta:-1}}),1);
  assert.equal((await db.creditGrant.findUniqueOrThrow({where:{id:order.grant.id}})).remaining,0);
});

test("Single-credit queue limits claims by Task and preserves one debit through claim, transfer and refund", async t => {
  const {url,db}=await startServer(t);
  const [learner, first, second, wrongTask, admin]=await Promise.all(Array.from({length:5},()=>registerLearner(url)));
  for(const [actor,task] of [[first,"Task 2"],[second,"Task 2"],[wrongTask,"Task 1"]]){
    await db.user.update({where:{id:actor.id},data:{role:"teacher",permissions:{create:{task,mark:true}}}});
  }
  await db.user.update({where:{id:admin.id},data:{role:"admin"}});
  const product=await db.product.findUniqueOrThrow({where:{kind:"single"}});
  const order=await db.order.create({data:{learnerId:learner.id,productId:product.id,key:randomUUID(),title:product.title,
    kind:"single",status:"confirmed",credits:2,grant:{create:{learnerId:learner.id,kind:"single",issued:2,remaining:2}}},include:{grant:true}});
  const essay=await db.essay.create({data:{learnerId:learner.id,questionVersionId:"q1-v1",mode:"practice"}});
  const call=(actor,path,method="GET",body,key)=>api(url,path,{actor,method,body,key});
  const pending=[];
  for(let n=1;n<=3;n++){
    const v=await db.essayVersion.create({data:{essayId:essay.id,versionNo:n,draftRevision:n,text:essayWithWords(50),contentHash:randomUUID()}});
    pending.push(v.id);
  }
  async function request(essayVersionId) {
    const body={essayVersionId,creditGrantId:order.grant.id}, key=randomUUID();
    const sent=await call(learner,"/review-requests","POST",body,key);
    assert.equal(sent.status,201,JSON.stringify(sent.error));
    assert.equal(sent.data.assignedTeacherId,null);
    assert.equal(sent.data.status,"waiting");
    assert.ok(Math.abs(Date.parse(sent.data.dueAt)-Date.now()-2*86_400_000)<5000);
    assert.equal((await call(learner,"/review-requests","POST",body,key)).data.id,sent.data.id);
    return "/review-requests/"+sent.data.id;
  }
  const path=await request(pending[0]), id=path.split("/").at(-1);
  for(const actor of [first,second]){
    const list=await call(actor,"/review-requests");
    assert.equal(list.status,200);
    assert.ok(list.data.some(review=>review.id===id && review.assignedTeacher===null));
    assert.equal((await call(actor,path)).status,404);
  }
  assert.ok((await call(wrongTask,"/review-requests")).data.every(review=>review.id!==id));
  assert.equal((await call(wrongTask,path+"/claim","POST",{})).status,404);
  const claims=await Promise.all([first,second].map(actor=>call(actor,path+"/claim","POST",{})));
  assert.deepEqual(claims.map(response=>response.status).sort(),[201,404]);
  const winner=claims[0].status===201?first:second;
  const loser=winner===first?second:first;
  const claimed=(await call(learner,path)).data;
  assert.equal(claimed.assignedTeacherId,winner.id);
  assert.equal(claimed.status,"marking");
  assert.equal((await call(winner,path+"/claim","POST",{})).data.id,id);
  assert.equal((await call(loser,path)).status,404);
  const feedback={scores:[6,6,6,6],note:"Fixture",suggestion:"Fixture"};
  assert.equal((await call(loser,path+"/evaluation-draft","PUT",feedback)).status,404);
  assert.equal((await call(winner,path+"/evaluation-draft","PUT",feedback)).status,200);
  assert.equal((await call(admin,path+"/reassign","POST",{teacherId:loser.id,reason:"Điều phối"})).status,201);
  assert.equal((await call(winner,path)).status,404);
  assert.equal(await db.creditLedger.count({where:{reviewId:id,delta:-1}}),1);

  const another=await request(pending[1]);
  const assigned=await call(admin,another+"/reassign","POST",{teacherId:first.id,reason:"Phân công"});
  assert.equal(assigned.status,201);
  assert.equal(assigned.data.assignedTeacherId,first.id);
  assert.equal((await call(admin,another+"/cancel","POST",{reason:"Hủy thử"})).status,201);
  const unclaimed=await request(pending[2]);
  for(let attempt=0;attempt<2;attempt++)
    assert.equal((await call(admin,unclaimed+"/cancel","POST",{reason:"Hủy khi chưa có người nhận"})).status,201);
  assert.equal((await db.creditGrant.findUniqueOrThrow({where:{id:order.grant.id}})).remaining,1);
  assert.equal(await db.creditLedger.count({where:{grantId:order.grant.id,delta:1}}),2);
});

test("Manual orders, concurrent debit and refund, weekly receipts and publication after expiry", async (t) => {
  const { url, db } = await startServer(t);
  const learner = await registerLearner(url),
    admin = await registerLearner(url),
    teacher = await registerLearner(url),
    outsider = await registerLearner(url);
  await db.user.update({ where: { id: admin.id }, data: { role: "admin" } });
  await db.user.update({
    where: { id: teacher.id },
    data: {
      role: "teacher",
      permissions: { create: { task: "Task 2", mark: true } },
    },
  });
  const request = (actor, path, body, extras = {}) =>
    api(url, path, {
      actor,
      body,
      method: body === undefined ? "GET" : "POST",
      ...extras,
    });
  async function ok(actor, path, body, extras) {
    const res = await request(actor, path, body, extras);
    assert.ok(
      res.status >= 200 && res.status < 300,
      path + " " + res.status + " " + JSON.stringify(res.error),
    );
    return res.data;
  }
  async function version(questionVersionId = "q1-v1", text = essayWithWords(50,"Reliable buses can reduce congestion on busy roads.")) {
    const essay = await ok(learner, "/essays", {
      questionVersionId,
      mode: "practice",
    });
    const draft = await ok(
      learner,
      "/essays/" + essay.id + "/draft",
      {
        text,
        outline: "",
        expectedRevision: 0,
      },
      { method: "PATCH" },
    );
    return ok(
      learner,
      "/essays/" + essay.id + "/versions",
      { draftRevision: draft.revision },
      { key: randomUUID() },
    );
  }
  const products = await ok(learner, "/products"),
    single = products.find((p) => p.kind === "single"),
    course = products.find((p) => p.kind === "course");
  const group = await db.courseGroup.findUniqueOrThrow({
    where: { id: course.groupId },
  });
  const scheduled = await db.assignment.findUniqueOrThrow({
    where: { groupId_week: { groupId: group.id, week: 2 } },
    select: {
      title: true,
      mode: true,
      opensAt: true,
      dueAt: true,
      questionVersionId: true,
    },
  });
  t.after(async () => {
    const { PrismaClient } = require("@prisma/client"),
      cleanup = new PrismaClient({
        datasources: { db: { url: process.env.TEST_DATABASE_URL } },
      });
    try {
      await cleanup.courseGroup.update({
        where: { id: group.id },
        data: { teacherId: group.teacherId },
      });
      await cleanup.product.update({
        where: { id: course.id },
        data: { credits: course.credits, durationDays: course.durationDays },
      });
      await cleanup.assignment.update({
        where: { groupId_week: { groupId: group.id, week: 2 } },
        data: scheduled,
      });
    } finally {
      await cleanup.$disconnect();
    }
  });
  const confirm = {
    status: "confirmed",
    reason: "Đã đối soát theo biên nhận",
    reference: "TX-" + randomUUID(),
  };
  const decision = (id) => "/admin/orders/" + id + "/decision";
  const orderFor = (p) =>
    ok(learner, "/orders", { productId: p.id }, { key: randomUUID() });
  const singleOrder = await orderFor(single);
  assert.ok((await ok(admin,"/notifications")).rows.some(row=>row.notification.target==="/admin?order="+singleOrder.id));
  assert.equal(
    (await request(learner, decision(singleOrder.id), confirm)).status,
    403,
  );
  assert.deepEqual(await ok(learner, "/me/credits"), []);
  await Promise.all([
    ok(admin, decision(singleOrder.id), confirm),
    ok(admin, decision(singleOrder.id), confirm),
  ]);
  const [grant] = await ok(learner, "/me/credits");
  assert.equal(grant.remaining, 1);
  assert.equal(
    await db.creditGrant.count({ where: { orderId: singleOrder.id } }),
    1,
  );
  assert.deepEqual(await ok(learner, "/me/enrollments"), []);
  assert.equal((await request(learner, "/questions/q4")).status, 404);
  const rejected = await orderFor(single);
  await ok(admin, decision(rejected.id), {
    status: "rejected",
    reason: "Chưa xác minh được",
  });
  assert.equal(
    await db.creditGrant.count({ where: { orderId: rejected.id } }),
    0,
  );
  const versions = [await version(), await version()],
    keys = [randomUUID(), randomUUID()];
  const send = (v, id, key) =>
    request(
      learner,
      "/review-requests",
      { essayVersionId: v.id, creditGrantId: id },
      { key },
    );
  const short=await version("q1-v1",essayWithWords(49).replaceAll(" ","\t\n"));
  const shortKey=randomUUID();
  const ledgerBeforeShort=await db.creditLedger.count({where:{grantId:grant.id}});
  for(let attempt=0;attempt<2;attempt++){
    const blocked=await send(short,grant.id,shortKey);
    assert.equal(blocked.status,422);
    assert.equal(blocked.error.code,"WORD_COUNT_TOO_LOW");
    assert.match(blocked.error.message,/49 từ.*50 từ/);
  }
  assert.equal(await db.reviewRequest.count({where:{essayVersionId:short.id}}),0);
  assert.equal(await db.creditLedger.count({where:{grantId:grant.id}}),ledgerBeforeShort);
  assert.equal((await db.creditGrant.findUniqueOrThrow({where:{id:grant.id}})).remaining,1);
  const race = await Promise.all(
    versions.map((v, i) => send(v, grant.id, keys[i])),
  );
  assert.deepEqual(race.map((r) => r.status).sort(), [201, 409]);
  const win = race.findIndex((r) => r.status === 201),
    review = race[win].data;
  assert.equal(
    (await send(versions[win], grant.id, keys[win])).data.id,
    review.id,
  );
  assert.equal(
    (await send(versions[1 - win], grant.id, keys[win])).status,
    409,
  );
  assert.equal(
    await db.creditLedger.count({ where: { grantId: grant.id, delta: -1 } }),
    1,
  );
  assert.equal(
    (await db.creditGrant.findUniqueOrThrow({ where: { id: grant.id } }))
      .remaining,
    0,
  );
  const cancel = "/review-requests/" + review.id + "/cancel",
    reason = { reason: "Không bố trí được giảng viên" };
  await Promise.all([ok(admin, cancel, reason), ok(admin, cancel, reason)]);
  assert.equal(
    (await db.creditGrant.findUniqueOrThrow({ where: { id: grant.id } }))
      .remaining,
    1,
  );
  assert.equal(
    await db.creditLedger.count({
      where: { grantId: grant.id, reason: "unable_to_assign" },
    }),
    1,
  );
  const order = await orderFor(course);
  await ok(
    admin,
    "/admin/products/" + course.id,
    {
      durationDays: course.durationDays,
      credits: course.credits === 10 ? 9 : course.credits + 1,
      teacherId: teacher.id,
    },
    { method: "PUT" },
  );
  await ok(admin, decision(order.id), confirm);
  const [enrollment] = await ok(learner, "/me/enrollments");
  const peer = await registerLearner(url);
  const peerOrder = await ok(peer,"/orders",{productId:course.id},{key:randomUUID()});
  await ok(admin,decision(peerOrder.id),confirm);
  const audience = {scope:"group",ids:[course.groupId]};
  const preview = await ok(teacher,"/notifications/preview",audience);
  assert.ok(preview.count >= 2);
  const teacherAudience={scope:"user",ids:[teacher.id]};
  const adminPreview=await ok(admin,"/notifications/preview",teacherAudience);
  assert.equal(adminPreview.count,1);
  await ok(admin,"/notifications/send",{...teacherAudience,signature:adminPreview.signature,title:"Lịch chấm tuần",body:"Kiểm tra các bài được giao."},{key:randomUUID()});
  assert.ok((await ok(teacher,"/notifications")).rows.some(row=>row.notification.senderId===admin.id && row.notification.senderRole==="admin"));
  const msg = {...audience,signature:preview.signature,title:"Nhắc chuẩn bị bài",body:"Đọc lại đề trước buổi học."};
  const sendKey={key:randomUUID()};
  await ok(teacher,"/notifications/send",msg,sendKey);
  await ok(teacher,"/notifications/send",msg,sendKey);
  assert.equal((await request(teacher,"/notifications/preview",{scope:"user",ids:[outsider.id]})).status,404);
  assert.equal((await request(learner,"/notifications/send",msg,sendKey)).status,403);
  const messages = async who => (await ok(who,"/notifications")).rows.filter(row=>row.notification.title===msg.title);
  const mine=await messages(learner);
  assert.equal(mine.length,1);
  assert.equal(mine[0].notification.senderRole,"teacher");
  assert.equal((await messages(outsider)).length,0);
  assert.equal((await request(peer,"/notifications/"+mine[0].id+"/read",{})).status,404);
  await ok(learner,"/notifications/"+mine[0].id+"/read",{});
  assert.ok((await messages(learner))[0].readAt);
  assert.equal((await messages(peer))[0].readAt,null);
  await ok(peer,"/notifications/read-all",{});
  assert.equal((await ok(peer,"/notifications?unread=1")).count,0);
  const courseGrant = (await ok(learner, "/me/credits")).find(
    (g) => g.kind === "course",
  );
  assert.equal(courseGrant.issued, course.credits);
  const groupPath = "/groups/" + course.groupId + "/assignments";
  assert.equal((await request(outsider, groupPath)).status, 404);
  await ok(learner, "/questions/q4");
  const { assignments } = await ok(learner, groupPath);
  assert.equal(assignments.length, 4);
  const exercisePath="/groups/"+course.groupId+"/exercises";
  const task={enrollmentId:enrollment.id,questionVersionId:assignments[0].questionVersionId,instruction:"Develop one example supporting your argument."};
  const exerciseKey={key:randomUUID()};
  const exercise=await ok(teacher,exercisePath,task,exerciseKey);
  assert.equal((await ok(teacher,exercisePath,task,exerciseKey)).id,exercise.id);
  const answerPath="/group-exercises/"+exercise.id+"/answer";
  assert.equal((await request(outsider,answerPath,{answer:"wrong account"})).status,404);
  const answer={answer:"Workers can reach the hospital when frequent bus services are available."};
  const receipt=await ok(learner,answerPath,answer);
  assert.equal((await ok(learner,answerPath,answer)).submittedAt,receipt.submittedAt);
  assert.equal((await request(learner,answerPath,{answer:"changed"})).status,409);
  assert.equal((await ok(teacher,groupPath)).exercises.find(x=>x.id===exercise.id).answer,answer.answer);
  assert.equal((await ok(learner,"/me/credits")).find(x=>x.id===courseGrant.id).remaining,courseGrant.issued);
  const plan = {
    ...scheduled,
    week: 2,
    mode: "test",
    opensAt: new Date(Date.now() - 3000).toISOString(),
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  };
  assert.equal((await request(outsider, groupPath, plan)).status, 403);
  await ok(teacher, groupPath, plan);
  for(let i=0;i<2;i++) {
    const reminders=(await ok(learner,"/notifications")).rows.filter(r=>r.notification.kind==="reminder");
    assert.equal(reminders.length,1);
    assert.equal(reminders[0].notification.target,"/group?assignment="+assignments[1].id);
  }
  const timed = await ok(
    learner,
    "/assignments/" + assignments[1].id + "/start",
    {},
  );
  const timedEssay = await ok(learner, "/essays/" + timed.id);
  assert.equal(timedEssay.questionVersion.id, plan.questionVersionId);
  assert.equal(timedEssay.mode, "test");
  assert.equal(timedEssay.assessmentSession.purpose, "weekly");
  assert.ok(
    Date.parse(timedEssay.assessmentSession.deadline) <=
      Date.now() + 40 * 60_000,
  );
  const week = assignments[0],
    submit = "/assignments/" + week.id + "/submissions",
    weekly = await version(week.questionVersionId,"Short weekly submission.");
  assert.equal(
    (await request(outsider, submit, { essayVersionId: weekly.id })).status,
    404,
  );
  const before = await db.creditLedger.count({
    where: { grantId: courseGrant.id },
  });
  const receipts = await Promise.all([
    ok(learner, submit, { essayVersionId: weekly.id }),
    ok(learner, submit, { essayVersionId: weekly.id }),
  ]);
  assert.equal(receipts[0].id, receipts[1].id);
  await db.enrollment.update({where:{id:enrollment.id},data:{expiresAt:new Date(Date.now()+3600000)}});
  await ok(learner,"/notifications");
  assert.equal(await db.notification.count({where:{eventKey:"due:"+enrollment.id+":"+week.id}}),0);
  await db.enrollment.update({where:{id:enrollment.id},data:{expiresAt:new Date(enrollment.expiresAt)}});
  assert.equal(
    await db.creditLedger.count({ where: { grantId: courseGrant.id } }),
    before,
  );
  assert.ok(
    (await ok(teacher, groupPath)).assignments[0].submissions.some(
      (s) => s.learner.id === learner.id,
    ),
  );
  assert.ok(
    [403, 404].includes(
      (await request(teacher, "/essay-versions/" + weekly.id)).status,
    ),
  );
  const reviewable=await version(week.questionVersionId);
  const active = await ok(
    learner,
    "/review-requests",
    { essayVersionId: reviewable.id, creditGrantId: courseGrant.id },
    { key: randomUUID() },
  );
  assert.equal(active.assignedTeacherId, teacher.id);
  const detail = "/review-requests/" + active.id;
  assert.equal((await request(outsider, detail)).status, 404);
  const transfer = (id) => ({ teacherId: id, reason: "Điều phối theo Task" });
  assert.equal(
    (await request(admin, detail + "/reassign", transfer(outsider.id))).status,
    409,
  );
  await db.user.update({
    where: { id: outsider.id },
    data: {
      role: "teacher",
      permissions: { create: { task: "Task 2", mark: true } },
    },
  });
  await ok(admin, detail + "/reassign", transfer(outsider.id));
  assert.equal((await request(teacher, detail)).status, 404);
  await ok(outsider, detail);
  await ok(admin, detail + "/reassign", transfer(teacher.id));
  assert.equal(
    await db.creditLedger.count({ where: { reviewId: active.id, delta: -1 } }),
    1,
  );
  await db.enrollment.update({
    where: { id: enrollment.id },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  await db.creditGrant.update({
    where: { id: courseGrant.id },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  assert.equal((await request(learner, "/questions/q4")).status, 404);
  assert.equal(
    (await send(versions[0], courseGrant.id, randomUUID())).status,
    409,
  );
  await ok(teacher, detail + "/claim", {});
  const feedback = {
    scores: [6, 6, 6.5, 7],
    evidence: "Reliable buses",
    suggestion: "Provide an example.",
    note: "Đã trình bày quan điểm.",
  };
  assert.equal(
    (
      await request(admin, detail + "/evaluation-draft", feedback, {
        method: "PUT",
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await request(
        teacher,
        detail + "/evaluation-draft",
        { ...feedback, evidence: "Unknown quotation" },
        { method: "PUT" },
      )
    ).status,
    400,
  );
  assert.equal((await request(teacher, detail + "/publish", {})).status, 409);
  const saveEvaluation = body => ok(teacher, detail + "/evaluation-draft", body, { method: "PUT" });
  assert.equal((await saveEvaluation(feedback)).evidence, feedback.evidence);
  for (const evidence of ["", "  \n ", undefined]) {
    assert.equal((await saveEvaluation({ ...feedback, evidence })).evidence, "");
  }
  assert.equal((await ok(learner, detail)).evaluation, null);
  await ok(teacher, detail + "/publish", {});
  assert.equal((await ok(learner, detail)).evaluation.evidence, "");
  const resultNotice=(await ok(learner,"/notifications")).rows.find(r=>r.notification.kind==="feedback");
  assert.equal(resultNotice.notification.target,"/reviews?review="+active.id);
  await ok(learner,"/notifications/"+resultNotice.id+"/read",{});
  assert.ok((await ok(teacher,"/notifications")).rows.some(r=>r.notification.target==="/teacher/group?assignment="+week.id));
  assert.deepEqual(
    (await ok(learner, detail)).evaluation.scores,
    feedback.scores,
  );
  assert.equal((await request(admin, detail + "/cancel", reason)).status, 409);
  const ticket = await ok(learner, "/support-tickets", {
    text: "Cần hỗ trợ kiểm tra đề.",
  });
  assert.ok(
    !(await ok(outsider, "/support-tickets")).some((t) => t.id === ticket.id),
  );
  assert.ok((await ok(admin,"/notifications")).rows.some(r=>r.notification.target==="/admin/support?ticket="+ticket.id));
  await ok(admin, "/admin/support-tickets/" + ticket.id + "/resolve", {});
  assert.equal(
    (await ok(learner, "/support-tickets")).find((t) => t.id === ticket.id)
      .status,
    "resolved",
  );
  assert.ok((await ok(admin, "/admin/metrics")).orders >= 2);
});
