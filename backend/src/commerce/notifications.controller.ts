import { BadRequestException, Body, Controller, Get, Headers, Param, Post, Query } from "@nestjs/common";
import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { CurrentUser, Principal, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { conflict, DAY, Input, keyField, lockOwner, stringField, Tx, unavailable } from "./common";
import { dates } from "./groups.controller";
import { notify } from "./notifications";

function memberScope(actor:Principal):Prisma.UserWhereInput {
  if (actor.role==="admin") return {active:true};
  return {active:true,role:"learner",enrollments:{some:{expiresAt:{gt:new Date()},group:{teacherId:actor.id}}}};
}
async function audience(tx:Tx, actor:Principal, body:Input) {
  const ids=body.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length>100 || ids.some(id=>typeof id!=="string" || id.length>191))
    throw new BadRequestException("Chọn đối tượng nhận hợp lệ.");
  let where:Prisma.UserWhereInput;
  if (body.scope==="group") {
    const groups=await tx.courseGroup.findMany({where:{id:{in:ids},teacherId:actor.role==="teacher"?actor.id:undefined},select:{id:true}});
    if (groups.length!==new Set(ids).size) unavailable();
    where={role:"learner",enrollments:{some:{groupId:{in:ids},expiresAt:{gt:new Date()}}}};
  } else if (body.scope==="role" && actor.role==="admin" && ids.every(id=>["teacher","learner"].includes(id))) {
    where={role:{in:ids}};
  } else if (body.scope==="user") {
    where={id:{in:ids}};
  } else throw new BadRequestException("Đối tượng không hợp lệ.");
  const users=await tx.user.findMany({where:{AND:[memberScope(actor),where]},select:{id:true},orderBy:{id:"asc"}});
  if (body.scope==="user" && users.length!==new Set(ids).size) unavailable();
  return users.map(u=>u.id);
}
const fingerprint=(ids:string[])=>createHash("sha256").update(JSON.stringify(ids)).digest("hex");

@Controller("notifications")
@Roles("learner","teacher","admin")
export class NotificationsController {
  constructor(private readonly db:PrismaService) {}

  @Get()
  async list(@CurrentUser() actor:Principal,@Query("cursor") cursor?:string,@Query("unread") unread?:string) {
    return this.db.$transaction(async tx=>{
      if (actor.role==="learner" && !cursor) {
        await lockOwner(tx,actor.id);
        const now=new Date();
        const courses=await tx.enrollment.findMany({where:{learnerId:actor.id,startsAt:{lte:now},expiresAt:{gt:now}},
          include:{group:{include:{assignments:true}},submissions:{select:{assignmentId:true}}}});
        for (const course of courses) {
          const submitted=new Set(course.submissions.map(s=>s.assignmentId));
          for (const a of course.group.assignments) {
            const {dueAt,opensAt}=dates(course.startsAt,course.expiresAt,a);
            if (submitted.has(a.id) || opensAt>now || +dueAt<=+now || +dueAt>+now+DAY) continue;
            await notify(tx,"due:"+course.id+":"+a.id,[actor.id],{
              kind:"reminder",title:"Bài tuần sắp đến hạn",body:a.title+" · Tuần "+a.week,target:"/group?assignment="+a.id,
            });
          }
        }
      }
      const owner={recipientId:actor.id};
      if (cursor && !await tx.notificationDelivery.findFirst({where:{...owner,id:cursor},select:{id:true}})) unavailable();
      const rows=await tx.notificationDelivery.findMany({where:{...owner,readAt:unread==="1"?null:undefined},
        orderBy:[{notification:{createdAt:"desc"}},{id:"desc"}],take:21,
        cursor:cursor?{id:cursor}:undefined,skip:cursor?1:0,include:{notification:true}});
      const count=await tx.notificationDelivery.count({where:{...owner,readAt:null}});
      return {rows:rows.slice(0,20),next:rows.length>20?rows[19].id:null,count};
    });
  }

  @Post("read-all")
  readAll(@CurrentUser() actor:Principal) {
    return this.db.notificationDelivery.updateMany({where:{recipientId:actor.id,readAt:null},data:{readAt:new Date()}});
  }

  @Post(":id/read")
  async read(@CurrentUser() actor:Principal,@Param("id") id:string) {
    const where={recipientId:actor.id,id};
    if (!await this.db.notificationDelivery.findFirst({where,select:{id:true}})) unavailable();
    await this.db.notificationDelivery.updateMany({where:{...where,readAt:null},data:{readAt:new Date()}});
    return {id};
  }

  @Get("audiences")
  @Roles("teacher","admin")
  async options(@CurrentUser() actor:Principal) {
    const [users,groups]=await Promise.all([
      this.db.user.findMany({where:memberScope(actor),select:{id:true,displayName:true,email:true},orderBy:{displayName:"asc"}}),
      this.db.courseGroup.findMany({where:{teacherId:actor.role==="teacher"?actor.id:undefined},select:{id:true,name:true}}),
    ]);
    return {users,groups};
  }

  @Post("preview")
  @Roles("teacher","admin")
  async preview(@CurrentUser() actor:Principal,@Body() body:Input) {
    const recipients=await audience(this.db,actor,body);
    return {count:recipients.length,signature:fingerprint(recipients)};
  }

  @Post("send")
  @Roles("teacher","admin")
  async send(@CurrentUser() actor:Principal,@Body() body:Input,@Headers("idempotency-key") rawKey:string) {
    const eventKey="message:"+actor.id+":"+keyField(rawKey);
    const title=stringField(body.title,"Tiêu đề",160),text=stringField(body.body,"Nội dung",5000);
    return this.db.$transaction(async tx=>{
      await lockOwner(tx,actor.id);
      const recipients=await audience(tx,actor,body);
      if (!recipients.length || body.signature!==fingerprint(recipients)) conflict("Danh sách người nhận đã thay đổi. Hãy kiểm tra lại.");
      const prior=await tx.notification.findUnique({where:{eventKey},include:{deliveries:{select:{recipientId:true}}}});
      if (prior && (prior.title!==title || prior.body!==text || fingerprint(prior.deliveries.map(d=>d.recipientId).sort())!==body.signature))
        conflict("Mã gửi đã dùng cho thông báo khác.");
      if (!prior) await notify(tx,eventKey,recipients,{kind:"message",title,body:text},actor);
      return {count:recipients.length};
    });
  }
}
