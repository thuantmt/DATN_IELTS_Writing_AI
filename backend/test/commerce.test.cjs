const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { startServer, registerLearner, api } = require("./harness.cjs");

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
  async function version(questionVersionId = "q1-v1") {
    const essay = await ok(learner, "/essays", {
      questionVersionId,
      mode: "practice",
    });
    const draft = await ok(
      learner,
      "/essays/" + essay.id + "/draft",
      {
        text: "Reliable buses can reduce congestion on busy roads.",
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
    weekly = await version(week.questionVersionId);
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
  const active = await ok(
    learner,
    "/review-requests",
    { essayVersionId: weekly.id, creditGrantId: courseGrant.id },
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
  await ok(teacher, detail + "/evaluation-draft", feedback, { method: "PUT" });
  assert.equal((await ok(learner, detail)).evaluation, null);
  await ok(teacher, detail + "/publish", {});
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
  await ok(admin, "/admin/support-tickets/" + ticket.id + "/resolve", {});
  assert.equal(
    (await ok(learner, "/support-tickets")).find((t) => t.id === ticket.id)
      .status,
    "resolved",
  );
  assert.ok((await ok(admin, "/admin/metrics")).orders >= 2);
});
