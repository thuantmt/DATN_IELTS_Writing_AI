const {spawn}=require("node:child_process");
const {once}=require("node:events");
const {createServer}=require("node:net");
const {randomUUID}=require("node:crypto");
const {PrismaClient}=require("@prisma/client");
const assert=require("node:assert/strict");
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function port(){
  const listener=createServer();
  await new Promise(resolve=>listener.listen(0,"127.0.0.1",resolve));
  const value=listener.address().port;
  await new Promise(resolve=>listener.close(resolve));return value;
}
async function startServer(t,overrides={}){
  const database=process.env.TEST_DATABASE_URL;
  if(!database || new URL(database).pathname!=="/writepath_test")throw Error("Test requires writepath_test.");
  const address=await port(),url="http://127.0.0.1:"+address+"/api/v1";
  const db=new PrismaClient({datasources:{db:{url:database}}});
  let proc;
  async function stop(){
    if(proc && proc.exitCode===null && proc.signalCode===null){
      const exited=once(proc,"exit");proc.kill();await exited;
    }
  }
  async function start(){
    let output="";
    proc=spawn(process.execPath,["dist/main.js"],{windowsHide:true,env:{...process.env,AI_API_KEY:"",AI_BASE_URL:"",SMTP_HOST:"",SMTP_FROM:"",...overrides,DATABASE_URL:database,PORT:String(address)},stdio:["ignore","pipe","pipe"]});
    proc.stdout.on("data",b=>{output=(output+b).slice(-2500);});proc.stderr.on("data",b=>{output=(output+b).slice(-2500);});
    for(let i=0;i<100;i++){
      if(proc.exitCode!==null)throw Error("API did not start. "+output);
      try {if((await fetch(url+"/me")).status===401)return;}catch{}
      await delay(150);
    }
    throw Error("API startup timed out. "+output);
  }
  t.after(async()=>{await stop();await db.$disconnect();});
  await start();
  return {url,db,start,stop,restart:async()=>{await stop();await start();}};
}
async function api(url,path,options={}){
  const headers={"X-WritePath-Client":"web",...(options.headers||{})};
  if(options.body!==undefined)headers["Content-Type"]="application/json";
  if(options.actor){headers.Cookie=options.actor.cookie;headers["X-CSRF-Token"]=options.actor.csrf;}
  if(options.key)headers["Idempotency-Key"]=options.key;
  const response=await fetch(url+path,{method:options.method||"GET",headers,body:options.body===undefined?undefined:JSON.stringify(options.body)});
  const payload=await response.json();
  return {...payload,status:response.status,headers:response.headers};
}
async function login(url,email,password){
  const result=await api(url,"/auth/login",{method:"POST",body:{email,password}});
  assert.equal(result.status,200,result.error?.message);
  const cookies=result.headers.getSetCookie().map(s=>s.split(";")[0]);
  return {id:result.data.id,email,password,cookie:cookies.join("; "),csrf:cookies.find(x=>x.startsWith("wp_csrf=")).slice(8)};
}
async function registerLearner(url){
  const id=randomUUID(),email="learner-"+id+"@writepath.test",password=randomUUID();
  const registration=await api(url,"/auth/register",{method:"POST",body:{displayName:"Learner "+id.slice(0,8),email,password,confirmPassword:password}});
  assert.equal(registration.status,201,registration.error?.message);return login(url,email,password);
}
function essayWithWords(count, opening = "") {
  const words = opening.match(/\S+/gu) ?? [];
  assert.ok(words.length <= count);
  return words.concat(Array(count - words.length).fill("detail")).join(" ");
}
module.exports={startServer,registerLearner,login,api,port,essayWithWords};

