import "reflect-metadata";
import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
async function main(){
  const app=await NestFactory.create<NestExpressApplication>(AppModule,{logger:["warn","error"]});
  app.useBodyParser("json",{limit:"512kb"});
  app.enableShutdownHooks();
  app.setGlobalPrefix("api/v1");
  await app.listen(Number(process.env.PORT||3001),"127.0.0.1");
  console.log("WritePath API đang chạy tại "+await app.getUrl()+"/api/v1");
}
main().catch(()=>{console.error("Không khởi động được API. Kiểm tra cổng, DATABASE_URL và migration.");process.exitCode=1;});

