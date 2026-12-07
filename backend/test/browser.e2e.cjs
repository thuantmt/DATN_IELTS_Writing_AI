const test=require("node:test");
const assert=require("node:assert/strict");
const {randomUUID}=require("node:crypto");
const {createServer}=require("node:http");
const {once}=require("node:events");
const {spawn}=require("node:child_process");
const {existsSync}=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright-core");
const {api,login,startServer,registerLearner,port,essayWithWords}=require("./harness.cjs");
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const newAccount=()=>({email:randomUUID()+"@writepath.test",password:randomUUID(),name:"Học viên "+randomUUID().slice(0,8)});

async function register(page,origin,account){
  await page.goto(origin+"/register");
  await page.getByLabel("Tên hiển thị").fill(account.name);
  await page.getByLabel("Email",{exact:true}).fill(account.email);
  await page.getByLabel("Mật khẩu",{exact:true}).fill(account.password);
  await page.getByLabel("Xác nhận mật khẩu").fill(account.password);
  await page.getByRole("button",{name:"Đăng ký",exact:true}).click();
  await page.getByText("Đã tạo tài khoản người học.",{exact:false}).waitFor();
}
async function signIn(page,origin,account){
  await page.goto(origin+"/login", {waitUntil: "domcontentloaded"});
  await page.getByLabel("Email",{exact:true}).fill(account.email);
  await page.getByLabel("Mật khẩu",{exact:true}).fill(account.password);
  const [login, me] = await Promise.all([
    page.waitForResponse(r=>r.url()===origin+"/api/v1/auth/login" && r.request().method()==="POST"),
    page.waitForResponse(r=>r.url()===origin+"/api/v1/me" && r.ok()),
    page.getByRole("button",{name:"Đăng nhập",exact:true}).click()
  ]);
  assert.equal(login.status(),200);
  assert.equal((await me.json()).data.email,account.email);
  await page.getByRole("button",{name:"Đăng xuất"}).waitFor();
}
async function mouseDrag(page, fromX, toX, y) {
  await page.mouse.move(fromX, y);
  await page.mouse.down();
  await page.mouse.move(toX, y, {steps: 12});
  await page.mouse.up();
}

async function signOut(page){
  await page.getByRole("button",{name:"Đăng xuất"}).click();
  await page.waitForURL(url=>url.pathname==="/welcome" && !url.hash);
  assert.equal(await page.getByRole("button",{name:"Đăng xuất"}).count(),0);
}
function executable(){
  const choices=[process.env.WRITEPATH_BROWSER,
    path.join(process.env["ProgramFiles(x86)"]||"","Microsoft/Edge/Application/msedge.exe"),
    path.join(process.env.ProgramFiles||"","Google/Chrome/Application/chrome.exe"),
    "/usr/bin/chromium","/usr/bin/google-chrome"];
  const found=choices.find(p=>p && existsSync(p));
  if(!found)throw Error("Đặt WRITEPATH_BROWSER trỏ tới Chrome hoặc Edge.");
  return found;
}
async function startBrowser(t,overrides={}) {
  const uiPort=await port(), origin="http://127.0.0.1:"+uiPort;
  const service=await startServer(t,{APP_ORIGIN:"http://localhost:"+uiPort,...overrides});
  const frontend=path.resolve(__dirname,"../../frontend");
  const mode=process.env.WRITEPATH_TEST_PREVIEW==="1"?["preview"]:[];
  const vite=spawn(process.execPath,[path.join(frontend,"node_modules/vite/bin/vite.js"),...mode,"--host","127.0.0.1","--port",String(uiPort),"--strictPort"],{cwd:frontend,windowsHide:true,stdio:"ignore",env:{...process.env,WRITEPATH_API_URL:new URL(service.url).origin}});
  t.after(()=>vite.kill());
  for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await sleep(150);}
  const browser=await chromium.launch({executablePath:executable(),headless:true});
  t.after(()=>browser.close());
  return {origin, service, browser};
}
test("Edge: account settings change passwords from the sidebar on desktop and mobile", { timeout: 90000 }, async t => {
  const { origin, service, browser } = await startBrowser(t);
  const learner = await registerLearner(service.url);
  const nextPassword = randomUUID();
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(desktop, origin, learner);
  await desktop.getByRole("link", { name: "Cài đặt tài khoản", exact: true }).press("Enter");
  const desktopForm = desktop.getByRole("region", { name: "Đổi mật khẩu" });
  await desktopForm.waitFor();
  await desktopForm.getByLabel("Mật khẩu hiện tại", { exact: true }).fill("wrong-password");
  await desktopForm.getByLabel("Mật khẩu mới", { exact: true }).fill(nextPassword);
  await desktopForm.getByLabel("Xác nhận mật khẩu mới", { exact: true }).fill("different");
  await desktopForm.getByRole("button", { name: "Đổi mật khẩu", exact: true }).click();
  await desktopForm.getByText("Nhập lại đúng mật khẩu mới.").waitFor();
  await desktopForm.getByLabel("Xác nhận mật khẩu mới", { exact: true }).fill(nextPassword);
  await desktopForm.getByRole("button", { name: "Đổi mật khẩu", exact: true }).click();
  await desktopForm.getByText("Mật khẩu hiện tại không đúng.").waitFor();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await signIn(mobile, origin, learner);
  const menu = mobile.getByRole("button", { name: "Mở menu" });
  await menu.click();
  await mobile.getByRole("link", { name: "Cài đặt tài khoản", exact: true }).click();
  const form = mobile.getByRole("region", { name: "Đổi mật khẩu" });
  await form.waitFor();
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  const current = form.getByLabel("Mật khẩu hiện tại", { exact: true });
  await current.fill(learner.password);
  await form.getByRole("button", { name: "Hiện mật khẩu hiện tại" }).click();
  assert.equal(await current.getAttribute("type"), "text");
  await form.getByRole("button", { name: "Ẩn mật khẩu hiện tại" }).click();
  assert.equal(await current.getAttribute("type"), "password");
  await form.getByLabel("Mật khẩu mới", { exact: true }).fill(nextPassword);
  await form.getByLabel("Xác nhận mật khẩu mới", { exact: true }).fill(nextPassword);
  const changed = mobile.waitForResponse(response => response.url() === origin + "/api/v1/me/password");
  await form.getByRole("button", { name: "Đổi mật khẩu", exact: true }).click();
  assert.equal((await changed).status(), 200);
  await mobile.waitForURL(origin + "/login");
  await mobile.getByRole("status").filter({ hasText: "Đã đổi mật khẩu." }).waitFor({timeout: 4000});
  await desktop.reload();
  await desktop.waitForURL(origin + "/login");
  await signIn(mobile, origin, { ...learner, password: nextPassword });
});

test("Edge: progress shows each scored version and opens the matching submission", {timeout:60000}, async t=>{
  const {origin, service, browser}=await startBrowser(t);
  const {db, url}=service;
  const learner=await registerLearner(url);
  const teacher=await registerLearner(url);
  await db.user.update({where:{id:teacher.id}, data:{role:"teacher"}});
  async function createEssay(questionVersionId) {
    return db.essay.create({data:{learnerId:learner.id, questionVersionId, mode:"practice"},
      include:{questionVersion:true}});
  }
  function submit(essay, versionNo, text) {
    return db.essayVersion.create({data:{essayId:essay.id, versionNo, draftRevision:versionNo,
      text, contentHash:randomUUID()}});
  }
  function scoreAi(version, score) {
    return db.aiJob.create({data:{ownerId:learner.id, essayVersionId:version.id, operationKey:randomUUID(),
      requestHash:"fixture", kind:"evaluation", status:"completed", stage:"explanation", input:{},
      model:"fixture", providerBase:"fixture", promptVersion:"fixture", rubricVersion:"fixture",
      scoring:{criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score}))}}});
  }
  const essay=await createEssay("q1-v1");
  const v1=await submit(essay,1,"Original response in version one.");
  const v2=await submit(essay,2,"Revised response in version two.");
  const ungraded=await createEssay("q3-v1");
  await submit(ungraded,1,"Written and submitted without a score.");
  await scoreAi(v1,6);
  const product=await db.product.findUniqueOrThrow({where:{kind:"single"}});
  const order=await db.order.create({data:{learnerId:learner.id, productId:product.id, key:randomUUID(),
    title:product.title, kind:"single", credits:1, status:"confirmed",
    grant:{create:{learnerId:learner.id, kind:"single", issued:1, remaining:0}}}, include:{grant:true}});
  await db.reviewRequest.create({data:{learnerId:learner.id, essayVersionId:v1.id, task:"Task 2",
    assignedTeacherId:teacher.id, creditGrantId:order.grant.id, key:randomUUID(), status:"returned",
    dueAt:new Date(), returnedAt:new Date(), evaluation:{create:{scores:[7,7,7,7], evidence:v1.text,
      note:"Fixture review", suggestion:"Fixture suggestion", publishedAt:new Date()}}}});

  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(10000);
  await signIn(page,origin,learner);
  await page.goto(origin+"/progress");
  const mode=page.getByLabel("Chế độ",{exact:true});
  const source=page.getByLabel("Nguồn điểm");
  const row=page.getByRole("row").filter({hasText:essay.questionVersion.title});
  const ungradedRow=page.getByRole("row").filter({hasText:ungraded.questionVersion.title});
  async function checkScore(label, version, score) {
    await row.getByText("Bản nộp mới nhất V2",{exact:true}).waitFor();
    await row.getByText(new RegExp(label+" V"+version)).waitFor();
    assert.equal(await row.getByRole("cell",{name:score.toFixed(1),exact:true}).count(),4);
  }
  async function openVersion(version) {
    await row.getByRole("link",{name:"Xem bản V"+version.versionNo}).click();
    await page.waitForURL(address=>address.pathname==="/history" && address.searchParams.get("version")===version.id);
    const modal=page.getByRole("dialog");
    await modal.getByRole("heading",{name:"V"+version.versionNo,exact:true}).waitFor();
    await modal.getByText(version.text,{exact:true}).waitFor();
    return modal;
  }
  await mode.selectOption("practice");
  await checkScore("Điểm AI",1,6);
  await page.reload();
  await mode.selectOption("practice");
  await checkScore("Điểm AI",1,6);
  await source.selectOption("Giảng viên");
  await checkScore("Điểm giảng viên",1,7);
  await ungradedRow.getByText("Bản nộp mới nhất V1",{exact:true}).waitFor();
  await ungradedRow.getByText("Chưa có điểm",{exact:true}).waitFor();
  assert.equal(await ungradedRow.getByRole("link").count(),0);
  await openVersion(v1);
  await page.reload();
  await page.getByRole("dialog").getByText(v1.text,{exact:true}).waitFor();

  await scoreAi(v2,8);
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+"/progress",{waitUntil:"domcontentloaded"});
  await mode.selectOption("practice");
  await checkScore("Điểm AI",2,8);
  await source.selectOption("Giảng viên");
  await checkScore("Điểm giảng viên",1,7);
  await source.selectOption("AI");
  const modal=await openVersion(v2);
  await modal.getByRole("button",{name:"So sánh với V1"}).click();
  await modal.getByRole("heading",{name:"V1",exact:true}).waitFor();
  await modal.getByRole("heading",{name:"V2",exact:true}).waitFor();

  const progressUrl=origin+"/api/v1/me/progress";
  await page.route(progressUrl,route=>route.fulfill({status:503,
    json:{error:{message:"Dữ liệu tiến độ tạm thời chưa sẵn sàng."}}}),{times:1});
  await page.goto(origin+"/progress",{waitUntil:"domcontentloaded"});
  const alert=page.getByRole("alert").filter({hasText:"Dữ liệu tiến độ tạm thời chưa sẵn sàng."});
  await alert.getByRole("button",{name:"Thử lại"}).click();
  await mode.selectOption("practice");
  await page.getByLabel("Task",{exact:true}).selectOption("Task 1");
  await page.getByText("Chưa có bản nộp phù hợp.",{exact:true}).waitFor();
});
test("Edge: grading word count follows the selected version and preserves earlier feedback", {timeout:90000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const {db,url}=service;
  const learner=await registerLearner(url);
  const teacher=await registerLearner(url);
  await db.user.update({where:{id:teacher.id},data:{role:"teacher"}});
  const task2=await db.essay.create({data:{learnerId:learner.id,questionVersionId:"q1-v1",mode:"practice"}});
  const task1=await db.essay.create({data:{learnerId:learner.id,questionVersionId:"q2-v1",mode:"practice"}});
  const version=(essay,number,count)=>db.essayVersion.create({data:{essayId:essay.id,versionNo:number,draftRevision:number,
    text:essayWithWords(count),contentHash:randomUUID()}});
  const short=await version(task2,1,49);
  const eligible=await version(task2,2,50);
  const task2Target=await version(task2,3,250);
  const task1Below=await version(task1,1,149);
  const task1Target=await version(task1,2,150);
  const product=await db.product.findUniqueOrThrow({where:{kind:"single"}});
  const order=await db.order.create({data:{learnerId:learner.id,productId:product.id,key:randomUUID(),
    title:product.title,kind:"single",credits:2,status:"confirmed",
    grant:{create:{learnerId:learner.id,kind:"single",issued:2,remaining:2}}},include:{grant:true}});

  const page=await browser.newPage();
  page.setDefaultTimeout(12000);
  await signIn(page,origin,learner);
  const dialog=page.getByRole("dialog");
  const minimum="Cần ít nhất 50 từ để gửi chấm.";
  const warning=target=>"Dưới mốc "+target+" từ của đề.";
  const cases=[
    {item:short,count:49,disabled:true,message:minimum},
    {item:eligible,count:50,disabled:false,message:warning(250)},
    {item:task2Target,count:250,disabled:false},
    {item:task1Below,count:149,disabled:false,message:warning(150)},
    {item:task1Target,count:150,disabled:false},
  ];
  async function checkLength(scope,button,c){
    await scope.getByText(c.count+" từ.",{exact:true}).waitFor();
    assert.equal(await button.isDisabled(),c.disabled);
    if(c.message) await scope.getByText(c.message,{exact:true}).waitFor();
    else assert.equal(await scope.getByText(/Cần ít nhất 50 từ|Dưới mốc/).count(),0);
  }
  const openAi=item=>page.goto(origin+"/history?essay="+item.essayId+"&version="+item.id);
  const evaluationUrl = "**/api/v1/ai/evaluations?*";
  const evaluationError = "Tạm thời chưa tải được kết quả chấm.";
  await page.route(evaluationUrl,route=>route.fulfill({status:503,json:{error:{message:evaluationError}}}));
  await openAi(eligible);
  const evaluationAlert = dialog.getByRole("alert").filter({hasText:evaluationError});
  await evaluationAlert.waitFor();
  const evaluationButton = dialog.getByRole("button",{name:"Đánh giá phiên bản này"});
  assert.equal(await evaluationButton.isDisabled(),true);
  await page.unroute(evaluationUrl);
  await evaluationAlert.getByRole("button",{name:"Tải lại",exact:true}).click();
  await checkLength(dialog,evaluationButton,cases[1]);
  assert.equal(await evaluationAlert.count(),0);

  for(const c of cases){
    await openAi(c.item);
    await checkLength(dialog,dialog.getByRole("button",{name:"Đánh giá phiên bản này"}),c);
  }

  await page.goto(origin+"/reviews");
  await page.getByRole("button",{name:"Gửi bài chấm",exact:true}).click();
  for(const c of cases){
    await dialog.getByLabel("Phiên bản bài viết").selectOption(c.item.id);
    await checkLength(dialog,dialog.getByRole("button",{name:"Xác nhận gửi · 1 lượt"}),c);
  }
  assert.equal(await db.creditLedger.count({where:{grantId:order.grant.id}}),0);

  await db.aiJob.create({data:{ownerId:learner.id,essayVersionId:short.id,operationKey:"evaluate:"+short.id,
    requestHash:"fixture",kind:"evaluation",status:"completed",stage:"explanation",input:{},
    model:"fixture",providerBase:"fixture",promptVersion:"fixture",rubricVersion:"fixture",
    scoring:{criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6,evidence:"detail",reason:"Kết quả đã lưu."}))}}});
  const published=await db.reviewRequest.create({data:{learnerId:learner.id,essayVersionId:short.id,
    task:"Task 2",assignedTeacherId:teacher.id,creditGrantId:order.grant.id,key:randomUUID(),status:"returned",
    dueAt:new Date(),returnedAt:new Date(),evaluation:{create:{scores:[7,7,7,7],evidence:"detail",
      note:"Nhận xét đã công bố.",suggestion:"Fixture",publishedAt:new Date()}}}});
  await openAi(short);
  await dialog.getByText("49 từ.",{exact:true}).waitFor();
  await dialog.getByText("TR · 6.0",{exact:true}).waitFor();
  assert.equal(await dialog.getByText(minimum,{exact:true}).count(),0);
  await page.goto(origin+"/reviews?review="+published.id);
  await dialog.getByText("Nhận xét đã công bố.",{exact:true}).waitFor();
});

test("Edge: chat returns to the selected duplicate after reload and reports an edited passage", {timeout:90000}, async t=>{
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  const answer="Phản hồi kiểm thử tiếng Việt.";
  const provider=createServer(async(req,res)=>{
    req.resume();
    await hold;
    res.writeHead(200,{"Content-Type":"text/event-stream"});
    res.end("data: "+JSON.stringify({choices:[{delta:{content:answer}}]})+"\n\ndata: [DONE]\n\n");
  });
  provider.listen(0,"127.0.0.1");
  await once(provider,"listening");
  t.after(async()=>{release();provider.closeAllConnections();await new Promise(resolve=>provider.close(resolve));});
  const {origin,service,browser}=await startBrowser(t,{AI_BASE_URL:"http://127.0.0.1:"+provider.address().port+"/v1",
    AI_MODEL:"local-chat-selection",AI_API_KEY:"test-only"});
  const learner=await registerLearner(service.url);
  const post=(endpoint,body,method="POST")=>api(service.url,endpoint,{actor:learner,body,method});
  const essay=(await post("/essays",{questionVersionId:"q1-v1",mode:"practice"})).data;
  const quote="Tuyến tàu 🚆 giúp giảm ùn tắc.";
  const original=`${quote}\r\nGiữa hai đoạn.\r\n${quote}`;
  assert.equal((await post("/essays/"+essay.id+"/draft",{text:original,outline:"",expectedRevision:0},"PATCH")).status,200);
  const page=await browser.newPage({viewport:{width:390,height:740}});
  page.setDefaultTimeout(12000);
  await signIn(page,origin,learner);
  const conversationUrl = "**/api/v1/conversations?*";
  const conversationError = "Tạm thời chưa tải được hội thoại.";
  await page.route(conversationUrl,route=>route.fulfill({status:503,json:{error:{message:conversationError}}}));
  await page.goto(origin+"/write/"+essay.id);
  const editor=page.getByRole("textbox",{name:"Nội dung bài viết"});
  const feedback=page.locator("summary").filter({hasText:"Phản hồi AI"});
  const jump=page.getByRole("button",{name:"Quay lại đoạn này"});
  await feedback.click();
  const conversationAlert = page.getByRole("alert").filter({hasText:conversationError});
  await conversationAlert.waitFor();
  const question = page.getByRole("textbox",{name:"Câu hỏi cho AI"});
  const send = page.getByRole("button",{name:"Gửi câu hỏi"});
  await question.fill("Làm sao để phát triển luận điểm này?");
  assert.equal(await send.isDisabled(),true);
  const welcome = page.getByRole("heading",{name:"Cùng làm rõ ý tưởng nhé."});
  assert.equal(await welcome.count(),0);
  await page.unroute(conversationUrl);
  await conversationAlert.getByRole("button",{name:"Tải lại",exact:true}).click();
  await welcome.waitFor();
  assert.equal(await send.isEnabled(),true);
  await question.clear();

  const normalizedStart=original.replace(/\r\n/g,"\n").lastIndexOf(quote);
  await editor.evaluate((node,{start,length})=>{
    node.focus();node.setSelectionRange(start,start+length);
    node.dispatchEvent(new KeyboardEvent("keyup",{bubbles:true}));
  },{start:normalizedStart,length:quote.length});
  await page.getByRole("button",{name:"Hỏi AI về đoạn này"}).click();
  const [sent]=await Promise.all([
    page.waitForResponse(r=>r.url().includes("/conversations/") && r.url().endsWith("/messages")),
    page.getByRole("button",{name:"Góp ý đoạn đã chọn"}).click(),
  ]);
  assert.equal(sent.status(),202,await sent.text());
  const {jobId}=(await sent.json()).data;
  const job=await api(service.url,"/ai/jobs/"+jobId,{actor:learner});
  assert.deepEqual(job.data.selectedRange,{start:original.lastIndexOf(quote),end:original.length,contextKey:"d:1"});

  await page.reload();
  await feedback.click();
  await jump.click();
  assert.deepEqual(await editor.evaluate(node=>[node.selectionStart,node.selectionEnd]),[normalizedStart,normalizedStart+quote.length]);
  await page.keyboard.insertText("Đoạn này đã sửa.");
  const [saved]=await Promise.all([
    page.waitForResponse(r=>r.request().method()==="PATCH" && r.url().endsWith("/draft")),
    page.getByRole("button",{name:"Lưu nháp"}).click(),
  ]);
  assert.equal((await saved.json()).data.revision,2);
  release();
  await feedback.click();
  await page.getByText(answer,{exact:true}).waitFor();
  await jump.click();
  await page.getByText("Đoạn trích thuộc bản nháp 1. Chưa xác định được vị trí trong bài hiện tại.").waitFor();
  const context=page.getByLabel("Ngữ cảnh hội thoại");
  await context.selectOption("d:2");
  await page.getByRole("heading",{name:"Cùng làm rõ ý tưởng nhé."}).waitFor();
  assert.equal(await page.getByText(answer,{exact:true}).count(),0);

  const restored=await post("/essays/"+essay.id+"/draft",{text:original,outline:"",expectedRevision:2},"PATCH");
  assert.equal(restored.status,200);
  const submitted=await api(service.url,"/essays/"+essay.id+"/versions",{actor:learner,method:"POST",
    body:{draftRevision:restored.data.revision},key:randomUUID()});
  assert.equal(submitted.status,201,JSON.stringify(submitted.error));
  const version=submitted.data.id;
  const conversation=await post("/conversations",{essayId:essay.id,essayVersionId:version});
  const submittedQuestion=await api(service.url,"/conversations/"+conversation.data.id+"/messages",{actor:learner,method:"POST",
    body:{text:"Góp ý đoạn trong V1",selectedText:quote,selectedRange:{start:original.lastIndexOf(quote),end:original.length}},key:randomUUID()});
  assert.equal(submittedQuestion.status,202,JSON.stringify(submittedQuestion.error));
  await page.goto(origin+"/history?essay="+essay.id+"&version="+version);
  await jump.click();
  const mark=page.getByRole("dialog").locator("mark.essay-evidence");
  assert.equal(await mark.textContent(),quote);
  assert.equal(await mark.evaluate(node=>node.previousSibling.textContent.length),original.lastIndexOf(quote));

  const assessment=await post("/assessment-sessions",{purpose:"entry",tasks:["Task 2"]});
  await page.goto(origin+"/write/"+assessment.data.essays[0].id);
  await feedback.click();
  await page.getByText("Trợ giúp AI mở sau khi nộp toàn bộ phiên kiểm tra.").waitFor();
  assert.equal(await page.getByRole("textbox",{name:"Câu hỏi cho AI"}).count(),0);
});

test("Edge: AI evidence highlights its submitted version and handles older quotes", {timeout:90000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const {db,url}=service;
  const learner=await registerLearner(url);
  const essay=(await api(url,"/essays",{actor:learner,method:"POST",body:{questionVersionId:"q1-v1",mode:"practice"}})).data;
  const repeated="Dẫn chứng lặp lại.", unique="Tuyến tàu 🚆 phục vụ nhiều người.", changed="Nội dung của bản nộp thứ hai.";
  const v1Text=`🚆 Mở bài.\r\n${repeated}\r\n${essayWithWords(52)}\r\n${repeated}\r\n${unique}`;
  const saveVersion=(versionNo,text)=>db.essayVersion.create({data:{essayId:essay.id,versionNo,
    draftRevision:versionNo,text,contentHash:randomUUID()}});
  const [v1,v2]=await Promise.all([saveVersion(1,v1Text),saveVersion(2,changed+" "+essayWithWords(52))]);
  const start=v1Text.lastIndexOf(repeated);
  const evidenceAnchor={versionId:v1.id,start,end:start+repeated.length};
  const criterion=(evidence,anchor)=>({criterion:"TR",score:6,evidence,reason:"Fixture",evidenceAnchor:anchor});
  async function storeResult(version,criteria,priorities){
    return db.aiJob.create({data:{ownerId:learner.id,essayVersionId:version.id,operationKey:"evaluate:"+version.id,
      requestHash:"fixture",kind:"evaluation",stage:"explanation",status:"completed",input:{},model:"fixture",
      providerBase:"fixture",promptVersion:"fixture",rubricVersion:"fixture",scoring:{criteria},
      explanation:{summary:"Fixture",priorities}}});
  }
  await storeResult(v1,[criterion(repeated,evidenceAnchor)],[
    {code:"development",evidence:unique,suggestion:"Dẫn chứng cũ tìm được."},
    {code:"cohesion",evidence:repeated,suggestion:"Dẫn chứng cũ bị lặp."},
  ]);
  await storeResult(v2,[criterion(changed)],[]);

  const page=await browser.newPage({viewport:{width:390,height:740}});
  page.setDefaultTimeout(12000);
  await signIn(page,origin,learner);
  const dialog=page.getByRole("dialog"), mark=dialog.locator("mark.essay-evidence");
  const openVersion=number=>page.getByRole("row").filter({has:page.getByRole("cell",{name:"V"+number,exact:true})})
    .getByRole("button",{name:"Xem bài"}).click();
  const isV1=request=>new URL(request.url()).searchParams.get("essayVersionId")===v1.id;
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  t.after(release);
  let holdV1=true;
  await page.route("**/api/v1/ai/evaluations?*",async route=>{
    if(holdV1 && isV1(route.request())){holdV1=false;await hold;}
    await route.continue();
  });

  await page.goto(origin+"/history");
  await Promise.all([page.waitForRequest(isV1),openVersion(1)]);
  await dialog.getByRole("button",{name:"Đóng hộp thoại"}).click();
  await openVersion(2);
  const latestQuote=dialog.getByRole("button",{name:changed,exact:true});
  await latestQuote.waitFor();
  const response=page.waitForResponse(isV1);
  release();
  await response;
  await latestQuote.click();
  await mark.waitFor();
  assert.equal(await mark.textContent(),changed);
  assert.equal(await dialog.getByText(repeated,{exact:true}).count(),0);

  await dialog.getByRole("button",{name:"Đóng hộp thoại"}).click();
  await openVersion(1);
  const quote=dialog.getByRole("button",{name:repeated,exact:true});
  await quote.click();
  await mark.waitFor();
  await page.waitForFunction(()=>document.activeElement?.matches("mark.essay-evidence"));
  assert.equal(await mark.evaluate(node=>node.previousSibling.textContent.length),start);
  assert.equal(await mark.evaluate(node=>node.parentElement.textContent),v1Text);
  assert.equal(await quote.count(),1);
  const box=await mark.boundingBox();
  assert.ok(box && box.y>=0 && box.y+box.height<=740);
  await dialog.getByRole("button",{name:unique,exact:true}).click();
  assert.equal(await mark.textContent(),unique);

  await page.goto(origin+"/write/"+essay.id);
  await page.getByRole("button",{name:changed,exact:true}).click();
  await dialog.getByRole("heading",{name:"Bản nộp V2"}).waitFor();
  await page.waitForFunction(()=>document.activeElement?.matches("mark.essay-evidence"));
  assert.equal(await mark.textContent(),changed);
});

test("Edge: assessment progress shows each Task and reveals the band after both are scored", {timeout:60000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const {db,url}=service;
  const actor=await registerLearner(url);
  const post=(path,body,method="POST")=>api(url,path,{actor,method,body});
  const start=await post("/assessment-sessions",{purpose:"entry"});
  assert.equal(start.status,201);
  for(const essay of start.data.essays){
    const response=await post("/essays/"+essay.id+"/draft",{expectedRevision:0,outline:"",
      text:essayWithWords(50,essay.questionVersion.task==="Task 1"?"First task response.":"Second task response.")},"PATCH");
    assert.equal(response.status,200);
  }
  const submitted=await post("/assessment-sessions/"+start.data.id+"/submit",{});
  assert.equal(submitted.status,201);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(12000);
  await signIn(page,origin,actor);
  await page.goto(origin+"/progress");
  const card=page.locator(".exam-result");
  const taskState=(task,status)=>card.getByText(new RegExp(task+" · .* · "+status));
  const band=card.getByText("Band Writing ước lượng (AI)",{exact:false});
  await taskState("Task 1","AI chưa sẵn sàng").waitFor();
  await taskState("Task 2","AI chưa sẵn sàng").waitFor();
  assert.equal(await band.count(),0);
  const jobs=await Promise.all(submitted.data.essays.map(async essay=>{
    const id=essay.versions[0].id;
    const task=essay.questionVersion.task;
    const row=await db.aiJob.create({data:{ownerId:actor.id,essayVersionId:id,operationKey:"evaluate:"+id,
      requestHash:"fixture",kind:"evaluation",status:task==="Task 1"?"processing":"queued",stage:"scoring",input:{},
      model:"fixture",providerBase:"fixture",promptVersion:"fixture",rubricVersion:"fixture"}});
    return {id:row.id,task};
  }));
  await page.getByRole("button",{name:"Cập nhật kết quả"}).click();
  await taskState("Task 1","Đang chấm").waitFor();
  await taskState("Task 2","Đang chờ chấm").waitFor();
  async function complete(task,score){
    const criteria=[task==="Task 1"?"TA":"TR","CC","LR","GRA"].map(criterion=>({criterion,score}));
    await db.aiJob.update({where:{id:jobs.find(job=>job.task===task).id},data:{status:"completed",scoring:{criteria}}});
  }
  await complete("Task 1",6);
  await taskState("Task 1","Đã có điểm AI").waitFor();
  assert.equal(await band.count(),0);
  await complete("Task 2",7);
  await taskState("Task 2","Đã có điểm AI").waitFor();
  await band.getByText("6.5",{exact:true}).waitFor();

  const task1=submitted.data.essays.find(essay=>essay.questionVersion.task==="Task 1");
  const versionId=task1.versions[0].id;
  const target="/history?"+new URLSearchParams({essay:task1.id,version:versionId});
  const link=card.getByRole("link",{name:"Xem bản nộp Task 1"});
  assert.equal(await link.getAttribute("href"),target);
  const requests=[], pageErrors=[];
  page.on("pageerror",error=>pageErrors.push(error.message));
  page.on("response",response=>{
    const {pathname}=new URL(response.url());
    if (pathname.startsWith("/api/v1/essays")) requests.push([pathname,response.status()]);
  });
  try {
    await Promise.all([page.waitForURL(origin+target),link.click()]);
    const dialog=page.getByRole("dialog");
    await dialog.getByText("TA · 6.0",{exact:true}).waitFor();
    assert.equal(await dialog.locator("blockquote").count(),0);
    const essay=dialog.locator(".essay-text").filter({hasText:"First task response."});
    await essay.waitFor();
    assert.equal(await essay.textContent(),essayWithWords(50,"First task response."));
  } catch (error) {
    const dialog=page.getByRole("dialog");
    t.diagnostic(JSON.stringify({url:page.url(),requests,pageErrors,dialogText:await dialog.textContent({timeout:500}).catch(()=>null)}));
    throw error;
  }
});

test("Edge: clean URLs, legacy links and browser history", {timeout:60000},async t=>{
  const {origin, service, browser}=await startBrowser(t);
  const context=await browser.newContext();
  const page=await context.newPage();
  const publicUrl=origin+"/practice?task=2";
  await page.goto(origin+"/welcome#welcome-title");
  await page.locator("#welcome-title").waitFor();
  assert.equal(page.url(),origin+"/welcome#welcome-title");
  await page.goto(origin+"/#/practice?task=2");
  await page.waitForURL(publicUrl);
  await page.reload();
  await page.getByLabel("Lọc kỹ năng").waitFor();
  await page.goBack();
  await page.waitForURL(origin+"/welcome#welcome-title");
  await page.goForward();
  await page.waitForURL(publicUrl);

  const learner=await registerLearner(service.url);
  const protectedUrl=origin+"/history?view=all";
  await page.goto(origin+"/#/history?view=all");
  await page.waitForURL(origin+"/login");
  await page.getByLabel("Email",{exact:true}).fill(learner.email);
  await page.getByLabel("Mật khẩu",{exact:true}).fill(learner.password);
  await page.getByRole("button",{name:"Đăng nhập",exact:true}).click();
  await page.waitForURL(protectedUrl);
  await page.getByRole("link",{name:"Kho đề luyện viết"}).click();
  await page.waitForURL(origin+"/practice");
  const tab=await context.newPage();
  await tab.goto(protectedUrl);
  await tab.reload();
  await tab.getByText("Các lần làm bài",{exact:true}).waitFor();
  assert.equal(tab.url(),protectedUrl);
  await tab.goto(origin+"/admin/users");
  await tab.getByRole("heading",{name:/403/}).waitFor();
});
test("Edge: register, role home on reload, save A, restart, second browser profile, deny B", {timeout:150000},async t=>{
  const {origin, service, browser}=await startBrowser(t);
  const page=await browser.newPage();page.setDefaultTimeout(12000);
  page.on("pageerror",e=>t.diagnostic(e.message));
  page.on("response",r=>{if(r.status()>=400 && !r.url().endsWith("/me")) t.diagnostic(r.status()+" "+new URL(r.url()).pathname);});
  let meRequests=0;
  page.on("request",r=>{if(r.url()===origin+"/api/v1/me") meRequests++;});
  await page.goto(origin);
  await page.getByRole("link",{name:"Xem kho đề"}).waitFor();
  const guestChecks=meRequests;
  await page.evaluate(()=>{for(let i=0;i<5;i++) window.dispatchEvent(new Event("focus"));});
  await page.locator('a[href="/courses"]').first().click();await page.getByRole("heading",{name:"Writing Foundation"}).waitFor();
  assert.equal(meRequests,guestChecks);
  assert.ok(await page.getByRole("link",{name:"Đăng nhập để đăng ký"}).count()>0);
  const a=newAccount(),b=newAccount(),teacher=newAccount();
  await register(page,origin,a);await signIn(page,origin,a);
  await page.getByRole("heading",{name:new RegExp(a.name)}).waitFor().catch(async e=>{t.diagnostic((await page.locator("main").innerText({timeout:1500})).slice(0,500));throw e;});
  await page.reload();await page.getByRole("heading",{name:new RegExp(a.name)}).waitFor();
  await page.getByRole("link",{name:"Kho đề luyện viết"}).click();
  await page.getByLabel("Lọc kỹ năng").selectOption("TA");
  await page.getByRole("article").filter({hasText:"A changing energy landscape"}).waitFor();
  assert.equal(await page.getByRole("article").filter({hasText:"Public transport & urban life"}).count(),0);
  await page.getByLabel("Lọc kỹ năng").selectOption("TR");
  await page.getByRole("article").filter({hasText:"Public transport & urban life"}).getByRole("link",{name:"Xem đề"}).click();
  await page.getByRole("button",{name:"Bắt đầu viết"}).click();
  const editor=page.getByLabel("Nội dung bài viết");
  const original="Frequent buses improve access to work. "+randomUUID();
  const saved=page.waitForResponse(r=>r.request().method()==="PATCH"&&r.url().endsWith("/draft")&&r.ok());
  await editor.fill(original);await saved;await page.getByText("Đã lưu",{exact:true}).waitFor();
  const essayUrl=page.url(),id=essayUrl.split("/").at(-1);
  await page.close();await service.restart();
  const second=await browser.newPage();await signIn(second,origin,a);
  await second.goto(origin+"/history");
  await second.locator('a[href="/write/'+id+'"]').first().click();
  assert.equal(await second.getByLabel("Nội dung bài viết").inputValue(),original);
  await signOut(second);await register(second,origin,b);await signIn(second,origin,b);
  await second.goto(origin+"/history");await second.getByText("Các lần làm bài",{exact:true}).waitFor();
  assert.equal(await second.locator('a[href="/write/'+id+'"]').count(),0);
  const denied=await second.request.get(origin+"/api/v1/essays/"+id);assert.equal(denied.status(),404);assert.equal((await denied.text()).includes(original),false);
  const buyer = await login(service.url, b.email, b.password);
  const single = await service.db.product.findUniqueOrThrow({where: {kind: "single"}});
  const pending = await api(service.url, "/orders", {
    actor: buyer, method: "POST", key: randomUUID(), body: {productId: single.id},
  });
  assert.equal(pending.data.status, "pending");
  await second.goto(origin+"/courses");
  await second.getByText("Chờ đối soát",{exact:true}).waitFor();
  await second.goto(origin+"/admin");await second.getByRole("heading",{name:/403/}).waitFor();await signOut(second);
  await register(second,origin,teacher);
  const admin=await registerLearner(service.url);
  await service.db.user.update({where:{id:admin.id},data:{role:"admin"}});
  await signIn(second,origin,admin);await second.waitForURL(origin+"/admin");
  await second.reload();await second.getByRole("heading",{name:"Tổng quan hệ thống"}).waitFor();
  const order=second.getByRole("row").filter({hasText:b.name});
  await order.getByRole("button",{name:"Đối soát"}).click();
  await second.getByLabel("Lý do xác nhận hoặc từ chối").fill("Đối soát trong database kiểm thử.");
  await second.getByRole("button",{name:"Lưu quyết định"}).click();
  await order.getByText("Đã xác nhận",{exact:true}).waitFor();
  await second.getByRole("link",{name:"Người dùng & quyền"}).click();
  await second.getByLabel("Tìm theo tên hoặc email").fill(teacher.email);
  const accountRow=second.getByRole("row").filter({hasText:teacher.email});
  await accountRow.getByRole("button",{name:"Xem chi tiết"}).click();
  await second.getByLabel("Lý do đổi vai trò hoặc khóa/mở tài khoản").fill("Phân công dạy cho buổi nghiệm thu");
  await second.getByRole("button",{name:"Cấp vai trò giảng viên"}).click();
  await second.getByText("Không tìm thấy tài khoản phù hợp.").waitFor();
  await second.getByRole("link",{name:"Giảng viên",exact:true}).click();
  await second.reload({waitUntil:"domcontentloaded"});
  await second.getByRole("heading",{name:"Danh sách giảng viên"}).waitFor();
  await second.getByLabel("Tìm theo tên hoặc email").fill(teacher.email);
  await accountRow.getByRole("button",{name:"Xem chi tiết"}).click();
  const task=second.getByRole("group",{name:"Task 1",exact:true});
  await task.getByLabel("Soạn đề").check();
  await second.getByText("Đã cập nhật quyền chuyên môn.").waitFor();
  await second.getByLabel("Lý do đổi vai trò hoặc khóa/mở tài khoản").fill("Kiểm tra trạng thái");
  await second.getByRole("button",{name:"Khóa",exact:true}).click();
  await second.getByLabel("Trạng thái tài khoản").selectOption("locked");
  await accountRow.getByRole("button",{name:"Xem chi tiết"}).click();
  await second.getByLabel("Lý do đổi vai trò hoặc khóa/mở tài khoản").fill("Hoàn tất kiểm tra");
  await second.getByRole("button",{name:"Mở khóa",exact:true}).click();
  await second.getByText("Không tìm thấy tài khoản phù hợp.").waitFor();
  await signOut(second);await signIn(second,origin,teacher);await second.waitForURL(origin+"/teacher");
  await second.reload();await second.getByRole("heading",{name:"Hàng chờ chấm bài"}).waitFor();
  await second.getByRole("link",{name:"Tài khoản của tôi",exact:true}).click();
  await second.getByRole("heading",{name:"Tài khoản giảng viên"}).waitFor();
  await second.getByText("Soạn đề · Đã cấp").waitFor();
  await second.getByText("Chưa phụ trách nhóm nào.").waitFor();
  await signOut(second);
  await signIn(second,origin,b);await second.goto(origin+"/courses");
  await second.getByText("Đã xác nhận",{exact:true}).waitFor();
  await second.getByText("Lượt lẻ còn hiệu lực: 1",{exact:true}).waitFor();
  await second.getByRole("link", {name: pending.data.id}).click();
  await second.getByRole("heading", {name: "Đã xác nhận thanh toán"}).waitFor();
  assert.equal(await second.getByText("Email liên hệ", {exact: true}).count(), 0);
  await second.setViewportSize({width:390,height:844});
  await second.getByRole("link",{name:"Tài khoản của tôi",exact:true}).click();
  await second.getByRole("heading",{name:"Tài khoản học viên"}).waitFor();
  await second.getByText("Chưa có khóa học đang hoạt động.").waitFor();
  assert.ok(await second.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await second.getByRole("link",{name:"Lịch sử mua hàng"}).click();
  await second.getByRole("link",{name:pending.data.id}).waitFor();
});


test("Demo checkout on desktop and mobile", {timeout: 90000}, async t => {
  const {origin, service, browser} = await startBrowser(t);
  const account = await registerLearner(service.url);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(page, origin, account);
  await page.goto(origin + "/courses");
  const buySingle = page.getByRole("link", {name: "Mua lượt chấm"});
  const buyCourse = page.getByRole("link", {name: "Mua khóa học"});
  await buySingle.click();
  await page.getByRole("link", {name: "Khóa luyện & lượt chấm", exact: true}).last().click();
  assert.equal(await service.db.order.count({where: {learnerId: account.id}}), 0);
  for (const [buy, method, price, width] of [
    [buySingle, "Chuyển khoản ngân hàng", "50.000 ₫", 1440],
    [buyCourse, "Ví MoMo", "499.000 ₫", 390],
  ]) {
    await page.setViewportSize({width, height: 900});
    await buy.click();
    await page.getByText(price, {exact: true}).waitFor();
    const name = page.getByLabel("Họ tên", {exact: true});
    const email = page.getByLabel("Email liên hệ", {exact: true});
    assert.equal(await email.inputValue(), account.email);
    await name.fill(" ");
    await email.fill("sai-email");
    await page.getByRole("button", {name: "Tiếp tục"}).click();
    await page.getByText("Nhập họ tên của bạn.").waitFor();
    await page.getByText("Nhập địa chỉ email hợp lệ.").waitFor();
    await name.fill("Trần Minh");
    await email.fill("minh@example.test");
    await page.getByLabel(method, {exact: true}).check();
    await page.getByRole("button", {name: "Tiếp tục"}).click();
    await page.getByRole("button", {name: "Chỉnh sửa"}).click();
    assert.equal(await name.inputValue(), "Trần Minh");
    assert.ok(await page.getByLabel(method, {exact: true}).isChecked());
    await page.getByRole("button", {name: "Tiếp tục"}).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", {name: "Xác nhận thanh toán"}).click();
    await page.getByRole("heading", {name: "Đã xác nhận thanh toán"}).waitFor();
    await page.reload();
    await page.getByText("minh@example.test", {exact: true}).waitFor();
    await page.getByText(price, {exact: true}).waitFor();
    await page.getByText(method, {exact: true}).waitFor();
    const receiptUrl=page.url();
    const bell=page.getByRole("button",{name:"Thông báo, 1 chưa đọc"});
    await bell.click();
    const panel=page.getByRole("region",{name:"Thông báo mới nhất"});
    const dot=panel.getByRole("img",{name:"Chưa đọc"});
    await dot.waitFor();
    assert.ok(await panel.evaluate(el=>el.getBoundingClientRect().left>=0 && el.getBoundingClientRect().right<=innerWidth));
    await page.keyboard.press("Escape");
    assert.ok(await bell.evaluate(el=>document.activeElement===el));
    await page.goto(origin+"/courses");
    await bell.click();
    await panel.getByRole("button",{name:/Đã mua lượt chấm lẻ|Đăng ký khóa học thành công/}).first().click();
    await page.waitForURL(receiptUrl);
    await page.getByRole("button",{name:"Thông báo, 0 chưa đọc"}).waitFor();
    await page.getByRole("link", {name: "Lịch sử đơn", exact: true}).click();
  }
  await page.getByRole("link", {name: "Vào khóa của tôi"}).click();
  await page.waitForURL(origin+"/group");
  assert.equal(await service.db.order.count({where: {learnerId: account.id}}), 2);
});

test("Edge: demo rehearsal across writing, teacher feedback, admin refund and weekly receipt", {timeout:120000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const {db,url}=service;
  const [learner,teacher,otherTeacher,admin]=await Promise.all(Array.from({length:4},()=>registerLearner(url)));
  const marker=await db.user.update({where:{id:teacher.id},data:{role:"teacher",permissions:{create:{task:"Task 2",mark:true}}}});
  const otherMarker=await db.user.update({where:{id:otherTeacher.id},data:{role:"teacher",permissions:{create:{task:"Task 2",mark:true}}}});
  await db.user.update({where:{id:admin.id},data:{role:"admin"}});
  const product=await db.product.findUniqueOrThrow({where:{kind:"single"}});
  const order=await db.order.create({data:{learnerId:learner.id,key:randomUUID(),productId:product.id,title:product.title,
    kind:"single",status:"confirmed",credits:2,
    grant:{create:{learnerId:learner.id,kind:"single",issued:2,remaining:2}}},include:{grant:true}});
  const question=await db.questionVersion.create({data:{question:{create:{}},versionNo:1,
    title:"Đề diễn tập Task 2 "+randomUUID().slice(0,8),task:"Task 2",type:"Opinion",topic:"Transport",
    prompt:"Discuss reliable transport.",source:"Fixture",status:"published"}});
  const course=await db.product.findUniqueOrThrow({where:{kind:"course"}});
  const group=await db.courseGroup.create({data:{name:"Nhóm diễn tập",courseTitle:"Writing Foundation · Diễn tập",teacherId:teacher.id}});
  const expiresAt=new Date(Date.now()+28*86_400_000);
  const courseOrder=await db.order.create({data:{learnerId:learner.id,key:randomUUID(),productId:course.id,
    title:course.title,kind:"course",status:"confirmed",credits:2,groupId:group.id,
    enrollment:{create:{learnerId:learner.id,groupId:group.id,expiresAt}},
    grant:{create:{learnerId:learner.id,kind:"course",task:"Task 2",issued:2,remaining:2,expiresAt}}},include:{grant:true}});
  const week=await db.assignment.create({data:{groupId:group.id,week:1,questionVersionId:"q1-v1",title:"Bài tuần diễn tập"}});

  const scenes={};
  let started=performance.now();
  function scene(label){
    const now=performance.now();
    scenes[label]=Math.round(now-started);
    started=now;
  }
  const quote="A unique queue response.";
  const text=essayWithWords(50,quote);
  const learnerPage=await browser.newPage({viewport:{width:1440,height:900}});
  await signIn(learnerPage,origin,learner);
  await learnerPage.goto(origin+"/practice?question="+question.questionId,{waitUntil:"domcontentloaded"});
  const [created]=await Promise.all([
    learnerPage.waitForResponse(r=>r.request().method()==="POST" && r.url().endsWith("/api/v1/essays") && r.ok()),
    learnerPage.getByRole("button",{name:"Bắt đầu viết"}).click(),
  ]);
  const {id:essayId}=(await created.json()).data;
  await learnerPage.waitForURL(origin+"/write/"+essayId);
  scene("loginAndQuestion");

  const dialog=learnerPage.getByRole("dialog");
  const readSingle=()=>db.creditGrant.findUniqueOrThrow({where:{id:order.grant.id},select:{remaining:true}}).then(row=>row.remaining);
  const singleCredits=[await readSingle()];
  async function saveAndSubmit(essayText){
    await learnerPage.getByRole("textbox",{name:"Nội dung bài viết"}).fill(essayText);
    const [saved]=await Promise.all([
      learnerPage.waitForResponse(r=>r.request().method()==="PATCH" && r.url().endsWith("/draft") && r.ok()),
      learnerPage.getByRole("button",{name:"Lưu nháp",exact:true}).click(),
    ]);
    assert.equal((await saved.json()).data.text,essayText);
    await learnerPage.getByRole("button",{name:"Nộp bài",exact:true}).click();
    const [submitted]=await Promise.all([
      learnerPage.waitForResponse(r=>r.request().method()==="POST" && r.url().endsWith("/versions") && r.ok()),
      dialog.getByRole("button",{name:"Chốt bản nộp",exact:true}).click(),
    ]);
    await dialog.waitFor({state:"detached"});
    return (await submitted.json()).data;
  }
  const version=await saveAndSubmit(text);
  assert.equal(version.versionNo,1);
  await learnerPage.getByRole("button",{name:"Sửa thành V2"}).click();
  const second=await saveAndSubmit(text+" Revised.");
  assert.equal(second.versionNo,2);
  assert.equal(second.parentVersionId,version.id);
  scene("saveAndSubmitV1V2");

  await db.aiJob.create({data:{ownerId:learner.id,essayVersionId:version.id,operationKey:"evaluate:"+version.id,
    requestHash:"demo-fixture",kind:"evaluation",stage:"explanation",status:"completed",input:{},model:"Dữ liệu diễn tập",
    providerBase:"fixture",promptVersion:"fixture",rubricVersion:"fixture",
    scoring:{criteria:["TR","CC","LR","GRA"].map(criterion=>({criterion,score:6,evidence:quote,reason:"Stored demo feedback",
      evidenceAnchor:{versionId:version.id,start:0,end:quote.length}}))},
    explanation:{summary:"Feedback prepared for the rehearsal.",priorities:[{code:"development",evidence:quote,suggestion:"Add a specific example."}]}}});
  await learnerPage.goto(origin+"/progress",{waitUntil:"domcontentloaded"});
  await learnerPage.getByLabel("Chế độ",{exact:true}).selectOption("practice");
  const progressRow=learnerPage.getByRole("row").filter({hasText:question.title});
  await progressRow.getByText("Bản nộp mới nhất V2",{exact:true}).waitFor();
  await progressRow.getByRole("link",{name:"Xem bản V1"}).click();
  await dialog.getByText("TR · 6.0",{exact:true}).waitFor();
  await dialog.getByRole("button",{name:quote,exact:true}).first().click();
  assert.equal(await dialog.locator("mark.essay-evidence").textContent(),quote);
  assert.equal(await dialog.locator(".essay-text").textContent(),text);
  scene("openSavedAiAndEvidence");

  await learnerPage.goto(origin+"/reviews",{waitUntil:"domcontentloaded"});
  async function sendReview(id){
    await learnerPage.getByRole("button",{name:"Gửi bài chấm",exact:true}).click();
    await dialog.getByLabel("Phiên bản bài viết").selectOption(id);
    await dialog.getByLabel("Nguồn lượt").selectOption(order.grant.id);
    await dialog.getByRole("button",{name:"Xác nhận gửi · 1 lượt"}).click();
    await dialog.waitFor({state:"detached"});
  }
  await sendReview(version.id);
  const learnerRow=learnerPage.getByRole("row").filter({hasText:question.title}).filter({hasText:"Task 2 · V1"});
  await learnerRow.getByText("Chờ giảng viên nhận",{exact:false}).waitFor();
  const firstRequest=await db.reviewRequest.findFirstOrThrow({where:{essayVersionId:version.id}});
  assert.ok(Math.abs(firstRequest.dueAt-firstRequest.createdAt-48*3_600_000)<5000);
  singleCredits.push(await readSingle());
  scene("sendSingleReview");

  const adminPage=await browser.newPage();
  await signIn(adminPage,origin,admin);
  await adminPage.goto(origin+"/admin/reviews");
  const adminRow=adminPage.getByRole("row").filter({hasText:question.title}).filter({hasText:"Chưa phân công"});
  await adminRow.getByRole("button",{name:"Phân công",exact:true}).waitFor();

  const teacherPage=await browser.newPage();
  await signIn(teacherPage,origin,teacher);
  await teacherPage.goto(origin+"/teacher");
  const queueRow=teacherPage.getByRole("row").filter({hasText:question.title}).filter({hasText:"Chờ nhận"});
  await queueRow.getByRole("button",{name:"Nhận chấm"}).click();
  const grading=teacherPage.getByRole("dialog");
  await grading.getByText(text,{exact:true}).waitFor();
  await learnerPage.reload();
  await learnerRow.getByText(marker.displayName,{exact:false}).waitFor();
  await learnerRow.getByText("Đang chấm",{exact:true}).waitFor();
  const note="Đã phát triển luận điểm chính.",suggestion="Bổ sung ví dụ cụ thể.";
  for (const criterion of ["TR","CC","LR","GRA"]) await grading.getByLabel(criterion,{exact:true}).fill("6.5");
  await grading.getByLabel("Nhận xét",{exact:true}).fill(note);
  await grading.getByLabel("Gợi ý sửa").fill(suggestion);
  await grading.getByRole("button",{name:"Lưu nháp chấm"}).click();
  await grading.getByText("Đã lưu nhận xét.").waitFor();
  await learnerRow.getByRole("button",{name:"Chi tiết"}).click();
  await dialog.getByText("Xem bản viết đã gửi · V1",{exact:true}).waitFor();
  assert.equal(await dialog.getByText(note,{exact:true}).count(),0);
  await dialog.getByRole("button",{name:"Đóng hộp thoại"}).click();
  await grading.getByRole("button",{name:"Công bố nhận xét"}).click();
  await grading.waitFor({state:"detached"});
  await learnerPage.reload();
  await learnerRow.getByRole("button",{name:"Chi tiết"}).click();
  await dialog.getByText(note,{exact:true}).waitFor();
  await dialog.getByRole("heading",{name:"Điểm giảng viên"}).waitFor();
  await dialog.getByRole("button",{name:"Đóng hộp thoại"}).click();
  scene("teacherClaimsAndPublishes");

  await sendReview(second.id);
  singleCredits.push(await readSingle());
  await adminPage.reload();
  const adminSecond=adminPage.getByRole("row").filter({hasText:question.title}).filter({hasText:"Task 2 · V2"});
  const adminDialog=adminPage.getByRole("dialog");
  async function assign(action,teacherId,reason){
    await adminSecond.getByRole("button",{name:action,exact:true}).click();
    await adminDialog.getByLabel("Giảng viên cùng Task").selectOption(teacherId);
    await adminDialog.getByLabel("Lý do").fill(reason);
    await adminDialog.getByRole("button",{name:"Xác nhận đổi người chấm"}).click();
    await adminDialog.waitFor({state:"detached"});
  }
  await assign("Phân công",teacher.id,"Phân công ca kiểm thử");
  await adminSecond.getByRole("cell",{name:marker.displayName,exact:true}).waitFor();
  await assign("Đổi người chấm",otherTeacher.id,"Điều phối ca kiểm thử");
  await adminSecond.getByRole("cell",{name:otherMarker.displayName,exact:true}).waitFor();
  await adminSecond.getByRole("button",{name:"Hủy & hoàn lượt"}).click();
  await adminDialog.getByLabel("Lý do").fill("Hoàn lượt ca kiểm thử");
  await adminDialog.getByRole("button",{name:"Xác nhận hủy và hoàn lượt"}).click();
  await adminSecond.getByText("Hoàn lượt ca kiểm thử",{exact:true}).waitFor();
  const requests=await db.reviewRequest.findMany({where:{creditGrantId:order.grant.id}});
  const canceled=requests.find(row=>row.essayVersionId===second.id);
  assert.equal(canceled.status,"cancelled");
  assert.equal(canceled.assignedTeacherId,otherTeacher.id);
  assert.equal(await db.creditLedger.count({where:{reviewId:canceled.id,delta:1}}),1);
  singleCredits.push(await readSingle());
  assert.deepEqual(singleCredits,[2,1,0,1]);
  const assigned=learnerPage.getByRole("row").filter({hasText:question.title}).filter({hasText:"Task 2 · V2"});
  await learnerPage.reload({waitUntil:"domcontentloaded"});
  await assigned.getByText("Đã hủy · Đã hoàn lượt",{exact:true}).waitFor();
  scene("adminAssignsTransfersAndRefunds");

  const sourceIds=[order.grant.id,courseOrder.grant.id];
  async function balances(){
    const grants=await db.creditGrant.findMany({where:{id:{in:sourceIds}},select:{kind:true,remaining:true},orderBy:{kind:"asc"}});
    return Object.fromEntries(grants.map(row=>[row.kind,row.remaining]));
  }
  async function checkDisplayedBalances({single,course}){
    const cards=learnerPage.locator(".review-summary .card");
    await cards.filter({hasText:"Lượt lẻ còn hiệu lực"}).getByText(String(single),{exact:true}).waitFor();
    await cards.filter({hasText:"Lượt khóa còn hiệu lực"}).getByText(String(course),{exact:true}).waitFor();
  }
  const before=await balances();
  assert.deepEqual(before,{single:1,course:2});
  await checkDisplayedBalances(before);
  const ledgerBefore=await db.creditLedger.count({where:{grantId:{in:sourceIds}}});
  await learnerPage.goto(origin+"/group",{waitUntil:"domcontentloaded"});
  const weeklyCard=learnerPage.locator("#week-"+week.id);
  await Promise.all([learnerPage.waitForURL("**/write/*"),weeklyCard.getByRole("button",{name:"Làm bài"}).click()]);
  const weeklyVersion=await saveAndSubmit("Weekly practice text recorded for the demo.");
  await learnerPage.goto(origin+"/group",{waitUntil:"domcontentloaded"});
  await weeklyCard.getByRole("button",{name:"Nộp bản viết"}).click();
  await dialog.getByLabel("Phiên bản cùng đề và chế độ").selectOption(weeklyVersion.id);
  await dialog.getByRole("button",{name:"Xác nhận nộp bài tuần"}).click();
  await weeklyCard.getByText("Đã nộp",{exact:true}).waitFor();
  const receipt=await db.assignmentSubmission.findFirstOrThrow({where:{assignmentId:week.id,learnerId:learner.id}});
  assert.equal(receipt.essayVersionId,weeklyVersion.id);
  await weeklyCard.getByText("Biên nhận "+receipt.id,{exact:false}).waitFor();
  assert.deepEqual(await balances(),before);
  assert.equal(await db.creditLedger.count({where:{grantId:{in:sourceIds}}}),ledgerBefore);
  await learnerPage.goto(origin+"/reviews",{waitUntil:"domcontentloaded"});
  await checkDisplayedBalances(before);
  scene("weeklyReceiptWithNoDebit");
  t.diagnostic(JSON.stringify({demoSceneMs:scenes,singleCredits,weeklyBeforeAndAfter:before}));
});

test("Teacher sends group news and publishes feedback, learners open their own notifications", {timeout:120000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const {db,url}=service;
  const [teacher,a,b]=await Promise.all(Array.from({length:3},()=>registerLearner(url)));
  await db.user.update({where:{id:teacher.id},data:{role:"teacher",permissions:{create:{task:"Task 2",mark:true}}}});
  const group=await db.courseGroup.create({data:{name:"Lớp kiểm thử",courseTitle:"Writing Foundation",teacherId:teacher.id}});
  const product=await db.product.findUniqueOrThrow({where:{kind:"course"}});
  const expiry=new Date(Date.now()+86400000*28);
  let grant;
  for(const student of [a,b]){
    const order=await db.order.create({data:{learnerId:student.id,key:randomUUID(),productId:product.id,title:product.title,
      kind:"course",status:"confirmed",credits:2,groupId:group.id,
      enrollment:{create:{learnerId:student.id,groupId:group.id,expiresAt:expiry}},
      grant:{create:{learnerId:student.id,kind:"course",task:"Task 2",issued:2,remaining:2,expiresAt:expiry}}},include:{grant:true}});
    if(student===a) grant=order.grant;
  }
  const page=await browser.newPage();
  await signIn(page,origin,teacher);
  await page.goto(origin+"/notifications");
  await page.getByRole("button",{name:"Gửi thông báo",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByRole("listbox").selectOption(group.id,{timeout:6000}).catch(async e=>{t.diagnostic(await dialog.innerText());throw e;});
  await dialog.getByLabel("Tiêu đề").fill("Lịch học tuần này");
  await dialog.getByLabel("Nội dung").fill("Chuẩn bị dàn ý Task 2.");
  const field = await dialog.getByLabel("Nội dung").boundingBox();
  await mouseDrag(page, field.x + 8, 2, field.y + 12);
  assert.equal(await dialog.getByLabel("Nội dung").inputValue(), "Chuẩn bị dàn ý Task 2.");
  await dialog.getByRole("button",{name:"Kiểm tra người nhận"}).click();
  await dialog.getByText("2 người nhận",{exact:true}).waitFor();
  await dialog.getByRole("button",{name:"Xác nhận gửi"}).click();
  await dialog.getByText("Đã gửi đến 2 người nhận.").waitFor();
  await dialog.getByRole("button",{name:"Đóng",exact:true}).click();
  await signOut(page);
  await signIn(page,origin,a);
  await page.getByRole("button",{name:"Thông báo, 1 chưa đọc"}).click();
  await page.getByRole("region",{name:"Thông báo mới nhất"}).getByRole("button",{name:/Lịch học tuần này/}).click();
  await page.getByRole("dialog").getByText("Chuẩn bị dàn ý Task 2.").waitFor();
  await page.getByRole("button",{name:"Đóng hộp thoại"}).click();
  await page.reload({waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:"Thông báo, 0 chưa đọc"}).waitFor();
  await signOut(page);
  await signIn(page,origin,b);
  await page.getByRole("button",{name:"Thông báo, 1 chưa đọc"}).waitFor();
  const call=async(actor,path,body,method="POST")=>{
    const res=await api(url,path,{actor,body,method,key:randomUUID()});
    assert.ok(res.status<300,JSON.stringify(res.error));return res.data;
  };
  const essay=await call(a,"/essays",{questionVersionId:"q1-v1",mode:"practice"});
  const draft=await call(a,"/essays/"+essay.id+"/draft",{text:essayWithWords(50,"Reliable buses reduce congestion."),outline:"",expectedRevision:0},"PATCH");
  const version=await call(a,"/essays/"+essay.id+"/versions",{draftRevision:draft.revision});
  const learnerPage=await browser.newPage();
  await signIn(learnerPage,origin,a);
  await db.courseGroup.update({where:{id:group.id},data:{teacherId:null}});
  try {
    await learnerPage.goto(origin+"/reviews");
    await learnerPage.getByRole("button",{name:"Gửi bài chấm",exact:true}).click();
    const reviewDialog=learnerPage.getByRole("dialog");
    await reviewDialog.getByLabel("Phiên bản bài viết").selectOption(version.id);
    await reviewDialog.getByRole("button",{name:"Xác nhận gửi · 1 lượt"}).click();
    await reviewDialog.getByRole("alert").filter({hasText:"Lượt khóa của bạn được giữ nguyên."}).waitFor();
  } finally {
    await db.courseGroup.update({where:{id:group.id},data:{teacherId:teacher.id}});
    await learnerPage.close();
  }
  const review=await call(a,"/review-requests",{essayVersionId:version.id,creditGrantId:grant.id});
  const path="/review-requests/"+review.id;
  await call(teacher,path+"/claim",{});
  await call(teacher,path+"/evaluation-draft",{scores:[6,6,6,6],evidence:"Reliable buses",note:"Đã có luận điểm.",suggestion:"Bổ sung ví dụ."},"PUT");
  await call(teacher,path+"/publish",{});
  await signOut(page);
  await signIn(page,origin,a);
  await page.getByRole("button",{name:"Thông báo, 1 chưa đọc"}).click();
  await page.getByRole("region",{name:"Thông báo mới nhất"}).getByRole("button",{name:/Bài Task 2 của bạn đã được chấm/}).click();
  await page.getByRole("dialog").getByText("Điểm giảng viên").waitFor();
  assert.ok(page.url().endsWith("/reviews?review="+review.id));
  const quote = dialog.locator("blockquote");
  await quote.click();
  const line = await quote.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rect = range.getBoundingClientRect();
    return {left: rect.left, right: rect.right, y: rect.top + rect.height / 2};
  });
  const outside = (await dialog.boundingBox()).x - 12;
  await mouseDrag(page, outside, line.right, line.y);
  assert.ok(await dialog.isVisible());
  await page.mouse.click(line.left, line.y);
  await mouseDrag(page, line.left, line.right, line.y);
  assert.equal(await page.evaluate(() => getSelection().toString().trim()), "Reliable buses");
  await quote.click(); // Clear the selection before starting a new drag.
  await mouseDrag(page, line.right, outside, line.y);
  assert.ok(await dialog.isVisible());
  const selected = await page.evaluate(() => getSelection().toString());
  assert.ok(selected.includes("Reliable buses"));
  await page.context().grantPermissions(["clipboard-read"], {origin});
  await page.keyboard.press("Control+c");
  const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clipboardText.replace(/\r\n/g, "\n"), selected);
  await page.mouse.click(outside, line.y);
  await dialog.waitFor({state: "detached"});
});

test("Switch timed writing tasks with saved drafts on laptop and mobile", {timeout:90000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const learner=await registerLearner(service.url);
  const page=await browser.newPage();
  await signIn(page,origin,learner);
  const start=page.getByRole("button",{name:"Bắt đầu lần kiểm tra mới"});
  const editor=page.getByLabel("Nội dung bài viết");
  const nav=page.getByRole("navigation",{name:"Chuyển phần thi"});
  const task=n=>nav.getByRole("button",{name:"Task "+n});
  for(const width of [1366,390]){
    await page.setViewportSize({width,height:850});
    await page.goto(origin+"/assessment");
    await start.click();
    await nav.waitFor();
    assert.equal(await task(1).getAttribute("aria-current"),"page");
    const firstUrl=page.url();
    await task(2).click(); // Switching an empty draft is allowed.
    await page.waitForURL(url=>url.href!==firstUrl);
    await nav.locator('[aria-current="page"]').filter({hasText:"Task 2"}).waitFor();
    const secondUrl=page.url();
    for(const [taskTitle,minimum] of [["Task 2",250],["Task 1",150]]){
      if(taskTitle==="Task 1") await task(1).click();
      await nav.locator('[aria-current="page"]').filter({hasText:taskTitle}).waitFor();
      const warning=page.getByText("· Dưới mốc "+minimum+" từ của đề",{exact:true});
      await editor.fill(essayWithWords(minimum-1).replaceAll(" "," \t\n"));
      await warning.waitFor();
      assert.match(await page.locator(".editor-bottom").innerText(),new RegExp((minimum-1)+" từ"));
      await editor.fill(essayWithWords(minimum));
      await warning.waitFor({state:"detached"});
      assert.match(await page.locator(".editor-bottom").innerText(),new RegExp(minimum+" từ"));
    }
    await task(2).click();
    await page.waitForURL(secondUrl);
    await editor.fill("Discuss the alternatives.");
    await task(1).click();
    await page.waitForURL(firstUrl);
    await nav.locator('[aria-current="page"]').filter({hasText:"Task 1"}).waitFor();
    await editor.fill("Compare the figures.");
    await page.getByRole("button",{name:"Mở dàn ý"}).click();
    await page.getByLabel("Dàn ý",{exact:true}).fill("Overall trend");
    await page.route("**/essays/*/draft",route=>route.abort(),{times:1});
    await task(2).click();
    await page.getByRole("button",{name:"Thử lưu lại"}).waitFor();
    assert.equal(page.url(),firstUrl);
    assert.equal(await editor.inputValue(),"Compare the figures.");
    await task(2).click();
    await page.waitForURL(secondUrl);
    await nav.locator('[aria-current="page"]').filter({hasText:"Task 2"}).waitFor();
    assert.equal(await editor.inputValue(),"Discuss the alternatives.");
    await task(1).click();
    await page.waitForURL(firstUrl);
    await page.reload();
    assert.equal(await editor.inputValue(),"Compare the figures.");
    assert.equal(await page.getByLabel("Dàn ý",{exact:true}).inputValue(),"Overall trend");
    const detail=async url=>(await (await page.request.get(origin+"/api/v1/essays/"+url.split("/").at(-1))).json()).data;
    const [a,b]=await Promise.all([detail(firstUrl),detail(secondUrl)]);
    assert.equal(a.assessmentSession.deadline,b.assessmentSession.deadline);
    assert.equal(a.assessmentSession.id,b.assessmentSession.id);
    assert.equal(b.assessmentSession.submittedAt,null);
    assert.equal(a.versions.length+b.versions.length,0);
  }
  await page.goto(origin+"/assessment");
  await page.getByLabel("Phần thi").selectOption("Task 2");
  await start.click();
  await editor.waitFor();
  assert.equal(await nav.count(),0);
  assert.equal(await page.locator(".writer-top .badge").innerText(),"Task 2");
});

test("Task 1 authoring shows field errors and prefills a standard reference in a revision", {timeout:60000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const actor=await registerLearner(service.url);
  await service.db.user.update({where:{id:actor.id},data:{role:"teacher",permissions:{create:{task:"Task 1",author:true}}}});
  const question=await service.db.question.create({data:{}});
  const old=await service.db.questionVersion.create({data:{questionId:question.id,authorId:actor.id,versionNo:1,status:"published",
    title:"Process authoring fixture",task:"Task 1",type:"Process",topic:"Môi trường",prompt:"Describe the stages.",
    imageUrl:"https://example.com/fixture.png",referenceData:{heading:"Paper",data:["Collect paper","Shred paper"]},source:"Fixture",rights:"Fixture"}});
  const page=await browser.newPage();
  page.setDefaultTimeout(12000);
  try {
    await page.route("https://example.com/**",route=>route.abort());
    await signIn(page,origin,actor);
    await page.goto(origin+"/teacher/content");
    await page.getByRole("button",{name:old.title,exact:true}).click();
    await page.getByRole("button",{name:"Soạn phiên bản mới"}).click();
    const dialog=page.getByRole("dialog");
    const reference=dialog.getByLabel("Dữ liệu đối chiếu JSON");
    const standard=JSON.parse(await reference.inputValue());
    assert.equal(standard.schemaVersion,1);
    assert.equal(standard.chartType,"process");
    await reference.fill(JSON.stringify({...standard,steps:[]}));
    await dialog.getByRole("button",{name:"Lưu bản nháp"}).click();
    await dialog.getByRole("alert").filter({hasText:"steps"}).waitFor();
    assert.equal(await reference.getAttribute("aria-invalid"),"true");
    await reference.fill(JSON.stringify(standard));
    await dialog.getByRole("button",{name:"Lưu bản nháp"}).click();
    await dialog.waitFor({state:"detached"});
    const v2=await service.db.questionVersion.findUniqueOrThrow({where:{questionId_versionNo:{questionId:question.id,versionNo:2}}});
    assert.deepEqual(v2.referenceData,standard);
    assert.deepEqual((await service.db.questionVersion.findUniqueOrThrow({where:{id:old.id}})).referenceData,old.referenceData);
  } finally {
    await service.db.questionVersion.updateMany({where:{questionId:question.id},data:{status:"draft"}});
  }
});

test("Task 1 figure Back returns to draft, then to the filtered catalog", {timeout:60000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const learner=await registerLearner(service.url);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await signIn(page,origin,learner);
  await page.goto(origin+"/practice",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:"Task 1",exact:true}).click();
  const card=page.locator("article").filter({hasText:"A changing energy landscape"});
  await card.getByRole("link",{name:"Xem đề"}).click();
  await page.getByRole("button",{name:"Bắt đầu viết"}).click();
  const editor=page.getByLabel("Nội dung bài viết");
  await editor.fill("Compare the two years.");
  await page.getByRole("button",{name:"Lưu nháp"}).click();
  await page.getByText("Đã lưu",{exact:true}).waitFor();
  await editor.focus();
  await editor.press("Control+End");
  await page.getByRole("button",{name:"Xem đề Task 1"}).click();
  await page.getByRole("button",{name:"Phóng to hình"}).click();
  await page.goBack();
  const dialog=page.getByRole("dialog");
  await dialog.waitFor({state:"detached"});
  assert.ok(await editor.evaluate(el=>document.activeElement===el && el.selectionStart===el.value.length));
  await page.goForward();
  await dialog.waitFor();
  await page.getByRole("button",{name:"Tiếp tục viết"}).click();
  await dialog.waitFor({state:"detached"});
  await page.goBack();
  await card.waitFor();
  assert.equal(await dialog.count(),0);
  assert.equal(await page.getByRole("button",{name:"Task 1",exact:true}).getAttribute("aria-pressed"),"true");
});
