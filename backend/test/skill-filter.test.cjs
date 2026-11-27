const test = require("node:test");
const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
const {api, registerLearner, startServer} = require("./harness.cjs");

test("Published question skills follow Task, the latest version and the cursor across pages", async t => {
  const {url, db} = await startServer(t);
  const teacher = await registerLearner(url);
  await db.user.update({where:{id:teacher.id}, data:{role:"teacher", permissions:{create:{task:"Task 2",author:true}}}});
  const prefix = randomUUID();
  const topic = "Skill filter " + prefix;
  const ids = Array.from({length:53}, (_,i) => prefix + "-" + String(i).padStart(2,"0"));
  const basic = {title:"Writing exercise", task:"Task 2", type:"Opinion", topic,
    prompt:"Discuss a public transport policy.", source:"WritePath test", rights:"Test author", premium:false};
  // Unique scope leaves other tests and existing catalogue pages untouched.
  try {
    await db.question.createMany({data:ids.map(id => ({id}))});
    await db.questionVersion.createMany({data:ids.map((questionId,index) => ({
      ...basic,questionId,versionNo:1,status:"published",skills:index===52 ? [] : ["CC","LR"]
    }))});
    await db.questionVersion.create({data:{...basic,questionId:ids[0],versionNo:2,status:"published",skills:["TR"]}});
    await db.questionVersion.create({data:{...basic,questionId:ids[1],versionNo:2,status:"draft",skills:["TR"]}});
    const filter="/questions?task=Task%202&topic="+encodeURIComponent(topic)+"&skill=LR";
    const first=await api(url,filter);
    assert.equal(first.status,200);
    assert.deepEqual(first.data.items.map(q=>q.questionId),ids.slice(1,51));
    assert.equal(first.data.nextCursor,ids[50]);
    const rest=await api(url,filter+"&cursor="+encodeURIComponent(first.data.nextCursor));
    assert.deepEqual(rest.data.items.map(q=>q.questionId),[ids[51]]);
    assert.equal(rest.data.nextCursor,null);
    assert.equal((await api(url,"/questions?skill=invalid")).status,400);
    assert.deepEqual((await api(url,"/questions/"+ids[52])).data.skills,[]);

    const create=(fields)=>api(url,"/questions",{actor:teacher,method:"POST",body:{...basic,...fields}});
    assert.equal((await create({skills:["TA"]})).status,400);
    assert.equal((await create({skills:"TR"})).status,400);
    const draft=await create({skills:["TR","CC","CC"]});
    assert.equal(draft.status,201);
    ids.push(draft.data.questionId);
    assert.deepEqual(draft.data.skills,["TR","CC"]);
    const update=(fields)=>api(url,"/question-versions/"+draft.data.id,{actor:teacher,method:"PATCH",body:{...basic,...fields}});
    const stored=()=>db.questionVersion.findUniqueOrThrow({where:{id:draft.data.id}});
    assert.equal((await update({title:"Edited using a previous client"})).status,200);
    assert.deepEqual((await stored()).skills,["TR","CC"]);
    assert.equal((await update({skills:[]})).status,200);
    assert.deepEqual((await stored()).skills,[]);
  } finally {
    await db.editorialEvent.deleteMany({where:{questionVersion:{questionId:{in:ids}}}});
    await db.questionVersion.deleteMany({where:{questionId:{in:ids}}});
    await db.question.deleteMany({where:{id:{in:ids}}});
  }
});
