const test = require("node:test");
const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
const {api, registerLearner, startServer} = require("./harness.cjs");
const {seedWriting} = require("../dist/writing/seed");
const {task1Reference, validateTask1Reference} = require("../dist/writing/task1-reference");

test("Fresh catalog seed supplies all six standard Task 1 reference types", async () => {
  const rows = new Map();
  await seedWriting({question:{upsert:async options => {
    assert.deepEqual(options.update,{});
    rows.set(options.create.id,options.create.versions.create);
  }}});
  const task1 = [...rows.values()].filter(row => row.task === "Task 1");
  assert.equal(task1.length,14);
  assert.deepEqual(new Set(task1.map(row=>row.referenceData.chartType)),new Set(["line","bar","pie","table","map","process"]));
  assert.ok(task1.every(row=>validateTask1Reference(row.referenceData,row.type).status==="ready"));
  assert.deepEqual(rows.get("q2").referenceData.series[0],{name:"Region A",values:[10,30]});
  assert.deepEqual(rows.get("wp-rail-services").referenceData.columns.map(column=>column.unit),[null,"departures","%"]);
  assert.deepEqual(rows.get("wp-station-square").referenceData.changes[0],{location:"northwest",before:"Car park",after:"Cycle hub"});
  assert.deepEqual(rows.get("wp-college-site").referenceData.changes[1],{location:"northeast",before:"Lawn",after:"Arts hall"});
  assert.equal(rows.get("wp-rainwater").referenceData.steps.at(-1),"Garden beds are watered");
  assert.equal(rows.get("q1").referenceData,undefined);
});

test("Incomplete and unsupported references are flagged without guessing missing facts", () => {
  const base={schemaVersion:1,heading:"Example"};
  const invalid=[
    ["Line graph",{...base,chartType:"line",unit:"%",labels:["2010","2020"],series:[{name:"A",values:[4]}]}],
    ["Bar chart",{...base,chartType:"bar",labels:["A"],series:[{name:"A",values:[4]}]}],
    ["Pie chart",{...base,chartType:"bar",unit:"%",labels:["A"],series:[{name:"A",values:[4]}]}],
    ["Table",{...base,chartType:"table",columns:[{label:"Rate",unit:null}],rows:[["90"]]}],
    ["Map",{...base,chartType:"map",beforeLabel:"Past",afterLabel:"Present",changes:[{before:"Old",after:"New"}]}],
    ["Process",{...base,chartType:"process",steps:["One step"]}],
    ["Process",{...base,schemaVersion:2,chartType:"process",steps:["One","Two"]}],
  ];
  for(const [type,data] of invalid) {
    const result=validateTask1Reference(data,type);
    assert.equal(result.status,"needs_review",type);
    assert.ok(result.issues.length);
  }
  assert.equal(task1Reference({id:"custom-map",title:"Custom map",type:"Map",task:"Task 1",
    referenceData:{labels:["Past","Present"],data:[["School"],["Library"]]}}).status,"needs_review");
});

test("Pinned submissions keep the old question and visual while new catalog reads have standard references", async t => {
  const {url,db}=await startServer(t);
  const actor=await registerLearner(url);
  const question=await db.question.create({data:{}});
  const questionData={questionId:question.id,task:"Task 1",type:"Bar chart",topic:"Test",
    title:"Pinned chart",prompt:"Compare both dates.",source:"Test figure",imageUrl:"https://example.com/chart.png"};
  const legacy={unit:"%",years:[2010,2020],series:[{region:"A",values:[10,30]}]};
  const first=await db.questionVersion.create({data:{...questionData,versionNo:1,status:"published",referenceData:legacy}});
  t.after(async()=>{
    try {await db.questionVersion.updateMany({where:{questionId:question.id},data:{status:"draft"}});}
    finally {await db.$disconnect();}
  });
  const created=await api(url,"/essays",{actor,method:"POST",body:{questionVersionId:first.id}});
  assert.equal(created.status,201);
  const essayPath="/essays/"+created.data.id;
  const draft=await api(url,essayPath+"/draft",{actor,method:"PATCH",body:{text:"Answer",outline:"",expectedRevision:0}});
  assert.equal(draft.status,200);
  const submitted=await api(url,essayPath+"/versions",{actor,method:"POST",body:{draftRevision:1},key:randomUUID()});
  assert.equal(submitted.status,201);
  const canonical=task1Reference(first).data;
  const second=await db.questionVersion.create({data:{...questionData,versionNo:2,status:"published",prompt:"Revised prompt.",
    imageUrl:"https://example.com/revised.png",referenceData:canonical}});
  const catalog=await api(url,"/questions/"+question.id,{actor});
  assert.equal(catalog.status,200);
  assert.equal(catalog.data.id,second.id);
  assert.deepEqual(catalog.data.task1Reference,{status:"ready",data:canonical});
  const pinned=await api(url,essayPath,{actor});
  assert.equal(pinned.status,200);
  assert.equal(pinned.data.questionVersion.id,first.id);
  assert.equal(pinned.data.questionVersion.prompt,first.prompt);
  assert.equal(pinned.data.questionVersion.imageUrl,first.imageUrl);
  assert.deepEqual(pinned.data.questionVersion.referenceData,legacy);
  assert.deepEqual(pinned.data.questionVersion.task1Reference,{status:"ready",data:canonical});
  assert.equal(pinned.data.versions[0].id,submitted.data.id);
});
