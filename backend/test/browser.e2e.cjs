const test=require("node:test");
const assert=require("node:assert/strict");
const {randomUUID}=require("node:crypto");
const {spawn}=require("node:child_process");
const {existsSync}=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright-core");
const {api,login,startServer,registerLearner,port}=require("./harness.cjs");
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const newAccount=()=>({email:randomUUID()+"@writepath.test",password:randomUUID(),name:"Học viên "+randomUUID().slice(0,8)});

async function register(page,origin,account){
  await page.goto(origin+"/#/register");
  await page.getByLabel("Tên hiển thị").fill(account.name);
  await page.getByLabel("Email",{exact:true}).fill(account.email);
  await page.getByLabel("Mật khẩu",{exact:true}).fill(account.password);
  await page.getByLabel("Xác nhận mật khẩu").fill(account.password);
  await page.getByRole("button",{name:"Đăng ký",exact:true}).click();
  await page.getByText("Đã tạo tài khoản người học.",{exact:false}).waitFor();
}
async function signIn(page,origin,account){
  await page.goto(origin+"/#/login", {waitUntil: "domcontentloaded"});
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
  await page.waitForURL(/#\/welcome$/);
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
async function startBrowser(t) {
  const uiPort=await port(), origin="http://127.0.0.1:"+uiPort;
  const service=await startServer(t,{APP_ORIGIN:"http://localhost:"+uiPort});
  const frontend=path.resolve(__dirname,"../../frontend");
  const vite=spawn(process.execPath,[path.join(frontend,"node_modules/vite/bin/vite.js"),"--host","127.0.0.1","--port",String(uiPort),"--strictPort"],{cwd:frontend,windowsHide:true,stdio:"ignore",env:{...process.env,WRITEPATH_API_URL:new URL(service.url).origin}});
  t.after(()=>vite.kill());
  for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await sleep(150);}
  const browser=await chromium.launch({executablePath:executable(),headless:true});
  t.after(()=>browser.close());
  return {origin, service, browser};
}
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
  await page.goto(origin+"/#/courses");await page.getByRole("heading",{name:"Writing Foundation"}).waitFor();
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
  await second.goto(origin+"/#/history");
  await second.locator('a[href="#/write/'+id+'"]').first().click();
  assert.equal(await second.getByLabel("Nội dung bài viết").inputValue(),original);
  await signOut(second);await register(second,origin,b);await signIn(second,origin,b);
  await second.goto(origin+"/#/history");await second.getByText("Các lần làm bài",{exact:true}).waitFor();
  assert.equal(await second.locator('a[href="#/write/'+id+'"]').count(),0);
  const denied=await second.request.get(origin+"/api/v1/essays/"+id);assert.equal(denied.status(),404);assert.equal((await denied.text()).includes(original),false);
  const buyer = await login(service.url, b.email, b.password);
  const single = await service.db.product.findUniqueOrThrow({where: {kind: "single"}});
  const pending = await api(service.url, "/orders", {
    actor: buyer, method: "POST", key: randomUUID(), body: {productId: single.id},
  });
  assert.equal(pending.data.status, "pending");
  await second.goto(origin+"/#/courses");
  await second.getByText("Chờ đối soát",{exact:true}).waitFor();
  await second.goto(origin+"/#/admin");await second.getByRole("heading",{name:/403/}).waitFor();await signOut(second);
  await register(second,origin,teacher);
  const admin=await registerLearner(service.url);
  await service.db.user.update({where:{id:admin.id},data:{role:"admin"}});
  await signIn(second,origin,admin);await second.waitForURL(/#\/admin$/);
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
  await signOut(second);await signIn(second,origin,teacher);await second.waitForURL(/#\/teacher$/);
  await second.reload();await second.getByRole("heading",{name:"Hàng chờ chấm bài"}).waitFor();
  await second.getByRole("link",{name:"Tài khoản của tôi",exact:true}).click();
  await second.getByRole("heading",{name:"Tài khoản giảng viên"}).waitFor();
  await second.getByText("Soạn đề · Đã cấp").waitFor();
  await second.getByText("Chưa phụ trách nhóm nào.").waitFor();
  await signOut(second);
  await signIn(second,origin,b);await second.goto(origin+"/#/courses");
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
  await page.goto(origin + "/#/courses");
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
    await page.goto(origin+"/#/courses");
    await bell.click();
    await panel.getByRole("button",{name:/Đã mua lượt chấm lẻ|Đăng ký khóa học thành công/}).first().click();
    await page.waitForURL(receiptUrl);
    await page.getByRole("button",{name:"Thông báo, 0 chưa đọc"}).waitFor();
    await page.getByRole("link", {name: "Lịch sử đơn", exact: true}).click();
  }
  await page.getByRole("link", {name: "Vào khóa của tôi"}).click();
  await page.waitForURL(/#\/group$/);
  assert.equal(await service.db.order.count({where: {learnerId: account.id}}), 2);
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
  await page.goto(origin+"/#/notifications");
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
  await page.getByRole("button",{name:/Lịch học tuần này/}).click();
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
  const draft=await call(a,"/essays/"+essay.id+"/draft",{text:"Reliable buses reduce congestion.",outline:"",expectedRevision:0},"PATCH");
  const version=await call(a,"/essays/"+essay.id+"/versions",{draftRevision:draft.revision});
  const review=await call(a,"/review-requests",{essayVersionId:version.id,creditGrantId:grant.id});
  const path="/review-requests/"+review.id;
  await call(teacher,path+"/claim",{});
  await call(teacher,path+"/evaluation-draft",{scores:[6,6,6,6],evidence:"Reliable buses",note:"Đã có luận điểm.",suggestion:"Bổ sung ví dụ."},"PUT");
  await call(teacher,path+"/publish",{});
  await signOut(page);
  await signIn(page,origin,a);
  await page.getByRole("button",{name:"Thông báo, 1 chưa đọc"}).click();
  await page.getByRole("button",{name:/Bài Task 2 của bạn đã được chấm/}).click();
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
    await page.goto(origin+"/#/assessment");
    await start.click();
    await nav.waitFor();
    assert.equal(await task(1).getAttribute("aria-current"),"page");
    const firstUrl=page.url();
    await task(2).click(); // Switching an empty draft is allowed.
    await page.waitForURL(url=>url.href!==firstUrl);
    await nav.locator('[aria-current="page"]').filter({hasText:"Task 2"}).waitFor();
    const secondUrl=page.url();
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
  await page.goto(origin+"/#/assessment");
  await page.getByLabel("Phần thi").selectOption("Task 2");
  await start.click();
  await editor.waitFor();
  assert.equal(await nav.count(),0);
  assert.equal(await page.locator(".writer-top .badge").innerText(),"Task 2");
});

test("Task 1 figure Back returns to draft, then to the filtered catalog", {timeout:60000}, async t=>{
  const {origin,service,browser}=await startBrowser(t);
  const learner=await registerLearner(service.url);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await signIn(page,origin,learner);
  await page.goto(origin+"/#/practice",{waitUntil:"domcontentloaded"});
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
