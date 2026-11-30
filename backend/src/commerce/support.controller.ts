import { BadRequestException, Body, Controller, Get, Headers, Param, Post, Res } from "@nestjs/common";
import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { Response } from "express";
import { notifyAdmins } from "./notifications";
import { CurrentUser, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { Actor, Input, keyField, lockOwner, optionalText, person, stringField, unavailable } from "./common";

const ticketFields = {
  id:true, text:true, userId:true, createdAt:true, status:true, questionId:true, jobId:true,
  resolvedAt:true, resolvedBy:{select:person}, attachment:{select:{name:true,mime:true}},
} as const;

function reportableVersion(actor:Actor):Prisma.QuestionVersionWhereInput {
  if (actor.role === "admin") return {};
  const published:Prisma.QuestionVersionWhereInput = {status:"published",premium:false};
  if (actor.role === "teacher") return {OR:[published,{authorId:actor.id},{reviewerId:actor.id},
    {status:"published",assignments:{some:{group:{teacherId:actor.id}}}}]};
  return {OR:[published,{essays:{some:{learnerId:actor.id}}},
    {status:"published",question:{versions:{some:{assignments:{some:{
      group:{enrollments:{some:{learnerId:actor.id,expiresAt:{gt:new Date()}}}}
    }}}}}}]};
}

const maxBytes = 256 * 1024;
function parseScreenshot(value:unknown) {
  if (value === undefined || value === null) return;
  if (typeof value !== "object" || Array.isArray(value)) throw new BadRequestException("Tệp đính kèm không hợp lệ.");
  const {name,mime,data} = value as Input;
  if (typeof name !== "string" || name.length > 160 || /[\\/\x00-\x1f\x7f]/.test(name) || typeof data !== "string" ||
      data.length > 4 * Math.ceil(maxBytes / 3) || !data.length)
    throw new BadRequestException("Cần ảnh PNG/JPEG có tên hợp lệ và dung lượng tối đa 256 KiB.");
  const buffer = Buffer.from(data,"base64");
  if (buffer.length > maxBytes || buffer.toString("base64") !== data) throw new BadRequestException("Dữ liệu ảnh không hợp lệ.");
  const png = mime === "image/png" && /\.png$/i.test(name) && buffer.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex")) && buffer.subarray(-8).equals(Buffer.from("49454e44ae426082","hex"));
  const jpeg = mime === "image/jpeg" && /\.jpe?g$/i.test(name) && buffer.subarray(0,3).equals(Buffer.from("ffd8ff","hex")) && buffer.subarray(-2).equals(Buffer.from("ffd9","hex"));
  if (!png && !jpeg) throw new BadRequestException("Nội dung tệp phải khớp định dạng PNG hoặc JPEG.");
  return {name,mime:png?"image/png":"image/jpeg",bytes:Uint8Array.from(buffer)};
}

@Controller()
@Roles("learner","teacher","admin")
export class SupportController {
  constructor(private readonly db:PrismaService) {}

  @Get("support-context")
  async context(@CurrentUser() actor:Actor) {
    const where=reportableVersion(actor);
    const [questions,jobs]=await Promise.all([
      this.db.question.findMany({where:{versions:{some:where}},orderBy:{id:"asc"},
        select:{id:true,versions:{where,orderBy:{versionNo:"desc"},take:1,select:{title:true,task:true}}}}),
      this.db.aiJob.findMany({where:{ownerId:actor.id},orderBy:{createdAt:"desc"},take:50,
        select:{id:true,kind:true,status:true,createdAt:true}}),
    ]);
    return {questions:questions.map(q=>({id:q.id,...q.versions[0]})),jobs};
  }

  @Get("support-tickets")
  list(@CurrentUser() actor:Actor) {
    return this.db.supportTicket.findMany({where:actor.role==="admin"?{}:{userId:actor.id},
      orderBy:{createdAt:"desc"},select:ticketFields});

  }

  @Post("support-tickets")
  create(@CurrentUser() actor:Actor,@Body() body:Input,@Headers("idempotency-key") key?:string) {
    const text=stringField(body?.text,"Mô tả lỗi",5000);
    const questionId=optionalText(body.questionId,"Đề liên quan"),jobId=optionalText(body.jobId,"Yêu cầu AI");
    const attachment=parseScreenshot(body.attachment);
    const id=key ? createHash("sha256").update(JSON.stringify([actor.id,keyField(key),text,questionId,jobId,body.attachment])).digest("hex") : undefined;
    return this.db.$transaction(async tx=>{
      if(id){
        await lockOwner(tx,actor.id);
        const prior=await tx.supportTicket.findUnique({where:{id},select:ticketFields});
        if(prior) return prior;
      }
      if(questionId && !await tx.question.findFirst({where:{id:questionId,versions:{some:reportableVersion(actor)}},select:{id:true}})) unavailable();
      if(jobId && !await tx.aiJob.findFirst({where:{id:jobId,ownerId:actor.id},select:{id:true}})) unavailable();
      const ticket = await tx.supportTicket.create({data:{id,text,userId:actor.id,questionId,jobId,
        attachment:attachment?{create:attachment}:undefined},select:ticketFields});
      await notifyAdmins(tx,"ticket:"+ticket.id,{kind:"support",title:"Yêu cầu hỗ trợ mới",body:text.slice(0,240),target:"/admin/support?ticket="+ticket.id});
      return ticket;
    });
  }

  @Get("support-tickets/:id/attachment")
  async download(@CurrentUser() actor:Actor,@Param("id") id:string,@Res() res:Response) {
    const file=await this.db.supportAttachment.findFirst({where:{ticketId:id,
      ticket:actor.role==="admin"?{}:{userId:actor.id}}});
    if(!file) unavailable();
    res.attachment(file.name).set("Content-Type","application/octet-stream").set("X-Content-Type-Options","nosniff").send(Buffer.from(file.bytes));
  }

  @Post("admin/support-tickets/:id/resolve")
  @Roles("admin")
  resolve(@CurrentUser() actor:Actor,@Param("id") id:string) {
    return this.db.$transaction(async tx=>{
      await tx.supportTicket.updateMany({where:{id,status:"open"},data:{status:"resolved",resolvedAt:new Date(),resolvedById:actor.id}});
      return tx.supportTicket.findUniqueOrThrow({where:{id},select:ticketFields});
    });
  }
}
