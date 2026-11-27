const test=require("node:test");
const assert=require("node:assert/strict");
const {randomUUID}=require("node:crypto");
const {spawn}=require("node:child_process");
const {existsSync}=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright-core");
const {startServer,registerLearner,port}=require("./harness.cjs");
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
  await page.goto(origin+"/#/login");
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
test("Edge: register, role home on reload, save A, restart, second browser profile, deny B", {timeout:150000},async t=>{
  const uiPort=await port(), origin="http://127.0.0.1:"+uiPort;
  const service=await startServer(t,{APP_ORIGIN:"http://localhost:"+uiPort});
  const frontend=path.resolve(__dirname,"../../frontend");
  const vite=spawn(process.execPath,[path.join(frontend,"node_modules/vite/bin/vite.js"),"--host","127.0.0.1","--port",String(uiPort),"--strictPort"],{cwd:frontend,windowsHide:true,stdio:"ignore",env:{...process.env,WRITEPATH_API_URL:new URL(service.url).origin}});
  t.after(()=>vite.kill());
  for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await sleep(150);}
  const browser=await chromium.launch({executablePath:executable(),headless:true});
  t.after(()=>browser.close());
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
  await second.goto(origin+"/#/courses");await second.getByRole("button",{name:"Đặt lượt chấm"}).click();
  await second.getByRole("button",{name:"Tạo đơn chờ đối soát"}).click();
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
  await second.getByLabel("Lý do đổi vai trò hoặc khóa/mở tài khoản").fill("Phân công dạy cho buổi nghiệm thu");
  const accountRow=second.getByRole("row").filter({hasText:teacher.email});
  await accountRow.getByRole("button",{name:"Cấp vai trò giảng viên"}).click();
  await accountRow.getByRole("button",{name:"Chuyển về người học"}).waitFor();
  await signOut(second);await signIn(second,origin,teacher);await second.waitForURL(/#\/teacher$/);
  await second.reload();await second.getByRole("heading",{name:"Hàng chờ chấm bài"}).waitFor();await signOut(second);
  await signIn(second,origin,b);await second.goto(origin+"/#/courses");
  await second.getByText("Đã xác nhận",{exact:true}).waitFor();
  await second.getByText("Lượt lẻ còn hiệu lực: 1",{exact:true}).waitFor();
});

