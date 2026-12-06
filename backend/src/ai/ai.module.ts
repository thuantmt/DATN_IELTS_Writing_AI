import { Body, Controller, Get, Headers, HttpCode, Module, Param, Post, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { CurrentUser, Principal, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { AiService } from "./ai.service";
import { EditorialController } from "./editorial.controller";
import { AiSettingsController } from "./settings.controller";

@Controller()
@Roles("learner")
class AiController {
  constructor(private service:AiService,private db:PrismaService){}
  @Post("conversations")
  open(@CurrentUser() actor:Principal,@Body() b:Record<string,unknown>){return this.service.conversation(actor.id,b,true);}
  @Get("conversations")
  conversation(@CurrentUser() actor:Principal,@Query() q:Record<string,string>){
    return this.service.conversation(actor.id,{...q,draftRevision:q.draftRevision===undefined?undefined:Number(q.draftRevision)},false);
  }
  @Get("essays/:id/conversations")
  contexts(@CurrentUser() actor:Principal,@Param("id") id:string){return this.service.contexts(actor.id,id);}
  @HttpCode(202) @Post("conversations/:id/messages")
  message(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() body:Record<string,unknown>,@Headers("idempotency-key") key:string){
    return this.service.chat(actor.id,id,body,key);
  }
  @HttpCode(202) @Post("ai/evaluations")
  evaluate(@CurrentUser() actor:Principal,@Body() body:Record<string,unknown>){return this.service.evaluation(actor.id,body.essayVersionId,true);}
  @Get("ai/evaluations")
  evaluation(@CurrentUser() actor:Principal,@Query("essayVersionId") id:string,@Query("includeLength") includeLength?:string){
    return this.service.evaluation(actor.id,id,false,includeLength==="true");
  }
  @Get("ai/jobs/:id")
  job(@CurrentUser() actor:Principal,@Param("id") id:string){return this.service.get(actor.id,id);}
  @HttpCode(202) @Post("ai/jobs/:id/retry")
  retry(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:Record<string,unknown>){return this.service.retry(actor.id,id,b.failedStage);}
  @Get("ai/jobs/:id/events")
  async events(@CurrentUser() actor:Principal,@Param("id") id:string,@Req() req:Request,@Res() res:Response) {
    let job=await this.service.get(actor.id,id);
    res.set({"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-store","X-Accel-Buffering":"no"});
    res.flushHeaders();
    let last="", count=0,closed=false;
    res.on("close",()=>{closed=true;});
    try {
      while(!closed && !res.destroyed) {
        const marker=job.updatedAt.toISOString()+":"+job.stage+":"+job.status;
        if (marker!==last) {
          const event=job.status==="completed"?"completed":job.status==="failed"?"failed":job.partialAnswer?"delta":job.scoring?"stage_completed":"progress";
          res.write("id: "+marker+"\nevent: "+event+"\ndata: "+JSON.stringify(job)+"\n\n");
          last=marker;
        } else if(++count%15===0)res.write(": heartbeat\n\n");
        if(job.status==="completed" || job.status==="failed") break;
        await new Promise(resolve=>setTimeout(resolve,700));
        if(closed)break;
        const authorized=await this.db.session.count({where:{id:req.sessionId,userId:actor.id,expiresAt:{gt:new Date()},user:{active:true,role:"learner"}}});
        if(!authorized)break;
        job=await this.service.get(actor.id,id);
      }
    } finally {if(!res.destroyed)res.end();}
  }
}
@Module({controllers:[AiController,EditorialController,AiSettingsController],providers:[AiService],exports:[AiService]})
export class AiModule {}

