const {spawnSync}=require("node:child_process");
require("dotenv").config({quiet:true});
function database(test){
  const value=process.env[test?"TEST_DATABASE_URL":"DATABASE_URL"];
  if(!value)throw Error("Thiếu cấu hình kết nối MySQL.");
  const url=new URL(value);
  const name=decodeURIComponent(url.pathname.slice(1));
  const expected=test?"writepath_test":(process.env.WRITEPATH_DEV_DB||"writepath_dev");
  if(!["mysql:"].includes(url.protocol)||name!==expected||(!test && name==="writepath_test"))throw Error("Tên database không khớp cấu hình phát triển/test.");
  if(test && process.env.DATABASE_URL){
    const dev=new URL(process.env.DATABASE_URL);
    if(dev.host===url.host && dev.pathname===url.pathname && !process.env.WRITEPATH_TEST_RUN)throw Error("Dev và test phải dùng database riêng.");
  }
  return value;
}
function runNode(args,env=process.env){
  const result=spawnSync(process.execPath,args,{stdio:"inherit",env});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error("Lệnh thất bại (exit "+result.status+").");
}
if(require.main===module){
  const test=process.argv[2]==="test-migrate";
  runNode([require.resolve("prisma/build/index.js"),"migrate","deploy"],{...process.env,DATABASE_URL:database(test)});
}
module.exports={database,runNode};

