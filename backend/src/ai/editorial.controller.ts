import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, Patch, Post } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { CurrentUser, Principal, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { usableImage } from "./provider";
import { validateSkills } from "../writing/skills";
import { task1Reference, validateTask1Reference, type Task1Reference } from "../writing/task1-reference";

type Input=Record<string,unknown>;
export function requiredText(x:unknown,label:string,max=2000) {
  if (typeof x!=="string" || !x.trim() || x.trim().length>max) throw new BadRequestException(label);
  return x.trim();
}
function validTask(x:unknown) {
  if (x!=="Task 1" && x!=="Task 2") throw new BadRequestException("Task không hợp lệ.");
  return x;
}
async function permission(db:Prisma.TransactionClient,id:string,task:string,cap:"author"|"review") {
  const p=await db.teacherPermission.findFirst({where:{userId:id,task,[cap]:true,user:{role:"teacher",active:true}}});
  if (!p) throw new ForbiddenException("Giảng viên chưa được cấp quyền này cho Task đã chọn.");
}
function validateTask1Material(imageUrl:unknown, reference:ReturnType<typeof validateTask1Reference>) {
  const fields:Record<string,string> = {};
  if (!usableImage(imageUrl)) fields.imageUrl="Cần hình PNG/JPEG/WebP hoặc URL HTTPS.";
  else if (imageUrl.length>240000) fields.imageUrl="Hình đề vượt quá kích thước cho phép.";
  if (reference.status==="needs_review") fields.referenceData=reference.issues.join(" ");
  else if (JSON.stringify(reference.data).length>24000) fields.referenceData="Dữ liệu đối chiếu vượt quá kích thước cho phép.";
  if (reference.status==="needs_review" || Object.keys(fields).length)
    throw new BadRequestException({message:Object.values(fields).join(" "),fields});
  return reference.data;
}
function material(b:Input) {
  const task=validTask(b.task);
  const type=requiredText(b.type,"Cần dạng đề.",120);
  const referenceData=task==="Task 1" ? validateTask1Material(b.imageUrl,validateTask1Reference(b.referenceData,type)) : Prisma.DbNull;
  if (typeof b.premium!=="boolean") throw new BadRequestException("Cần chọn phạm vi công khai hoặc đề khóa.");
  return {title:requiredText(b.title,"Cần tiêu đề.",180),task,type,
    topic:requiredText(b.topic,"Cần chủ đề.",120),prompt:requiredText(b.prompt,"Cần nội dung đề.",12000),
    source:requiredText(b.source,"Cần nguồn học liệu."),rights:requiredText(b.rights,"Cần mô tả quyền sử dụng."),
    premium:b.premium, skills:validateSkills(b.skills,task), imageUrl:task==="Task 1"?b.imageUrl as string:null,
    referenceData};
}
const authorName={select:{id:true,displayName:true}} as const;
async function checkActiveTerms(db: Prisma.TransactionClient, topic: string, type: string) {
  const retired = await db.taxonomyItem.findFirst({
    where: { active: false, OR: [{ kind: "topic", code: topic }, { kind: "type", code: type }] },
    select: { label: true },
  });
  if (retired) throw new BadRequestException("Danh mục đã ngừng sử dụng: " + retired.label);
}
@Controller()
@Roles("teacher","admin")
export class EditorialController {
  constructor(private db:PrismaService) {}
  @Get("editorial")
  async list(@CurrentUser() actor:Principal) {
    const admin=actor.role==="admin";
    const permissions=admin?[]:await this.db.teacherPermission.findMany({where:{userId:actor.id}});
    const reviewTasks=permissions.filter(p=>p.review).map(p=>p.task);
    const [versions,assignments,authors]=await Promise.all([
      this.db.questionVersion.findMany({where:admin?{}:{OR:[{authorId:actor.id},{task:{in:reviewTasks},status:{in:["review","approved","published"]}}]},
        orderBy:{createdAt:"desc"},include:{author:authorName,reviewer:authorName,editorialEvents:{select:{action:true,reason:true,createdAt:true,actor:authorName},orderBy:{createdAt:"asc"}}}}),
      this.db.editorialAssignment.findMany({where:admin?{}:{authorId:actor.id},include:{author:authorName},orderBy:{dueAt:"asc"}}),
      admin?this.db.teacherPermission.findMany({where:{author:true,user:{role:"teacher",active:true}},include:{user:authorName}}):[],
    ]);
    return {versions:versions.map(version=>({...version, task1Reference:task1Reference(version)})),assignments,authors,permissions};
  }
  @Roles("admin") @Post("editorial/assignments")
  async assign(@CurrentUser() admin:Principal,@Body() b:Input) {
    const authorId=requiredText(b.authorId,"Cần giảng viên được giao.",200), task=validTask(b.task);
    const dueAt=new Date(requiredText(b.dueAt,"Cần hạn hoàn thành.",64));
    if (!Number.isFinite(+dueAt)||dueAt<=new Date()) throw new BadRequestException("Hạn hoàn thành phải ở tương lai.");
    await permission(this.db,authorId,task,"author");
    return this.db.editorialAssignment.create({data:{authorId,assignedById:admin.id,brief:requiredText(b.brief,"Cần mô tả nhiệm vụ."),dueAt,task}});
  }
  @Roles("teacher") @Post("questions")
  create(@CurrentUser() actor:Principal,@Body() b:Input) {
    const fields=material(b);
    return this.db.$transaction(async tx=>{
      await permission(tx,actor.id,fields.task,"author");
      await checkActiveTerms(tx, fields.topic, fields.type);
      let questionId:string, versionNo=1;
      if (b.parentVersionId) {
        const parent=await tx.questionVersion.findFirst({where:{id:requiredText(b.parentVersionId,"Mã phiên bản không hợp lệ."),authorId:actor.id,status:"published"}});
        if (!parent) throw new NotFoundException("Không tìm thấy bản đề đã xuất bản của bạn.");
        if (parent.task!==fields.task) throw new BadRequestException("Phiên bản mới phải giữ Task của đề.");
        fields.skills ??= validateSkills(parent.skills,fields.task);
        questionId=parent.questionId;
        await tx.$queryRaw`SELECT id FROM questions WHERE id=${questionId} FOR UPDATE`;
        const latest=await tx.questionVersion.findFirst({where:{questionId},orderBy:{versionNo:"desc"}});
        if (latest?.id!==parent.id) throw new ConflictException("Đề đã có phiên bản mới hơn.");
        versionNo=parent.versionNo+1;
      } else {
        questionId=(await tx.question.create({data:{}})).id;
      }
      const v=await tx.questionVersion.create({data:{...fields,questionId,versionNo,authorId:actor.id}});
      if (b.assignmentId) {
        const result=await tx.editorialAssignment.updateMany({where:{id:requiredText(b.assignmentId,"Mã nhiệm vụ không hợp lệ."),task:fields.task,authorId:actor.id,questionVersionId:null},
          data:{questionVersionId:v.id}});
        if (!result.count) throw new ConflictException("Nhiệm vụ không còn khả dụng cho đề này.");
      }
      await tx.editorialEvent.create({data:{actorId:actor.id,questionVersionId:v.id,action:"created"}});
      return v;
    });
  }
  @Roles("teacher") @Patch("question-versions/:id")
  async edit(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:Input) {
    const fields=material(b);
    return this.db.$transaction(async tx=>{
      await permission(tx,actor.id,fields.task,"author");
      await checkActiveTerms(tx, fields.topic, fields.type);
      const result=await tx.questionVersion.updateMany({where:{id,task:fields.task,status:"draft",authorId:actor.id},data:fields});
      if (!result.count) throw new ConflictException("Chỉ sửa được bản nháp do bạn soạn.");
      return {id};
    });
  }
  @Roles("teacher") @Post("question-versions/:id/submit-review")
  submit(@CurrentUser() actor:Principal,@Param("id") id:string) {
    return this.transition(id,actor,"submit");
  }
  @Roles("teacher") @Post("question-versions/:id/review")
  review(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:Input) {
    if (!["approve","return"].includes(String(b.verdict))) throw new BadRequestException("Kết luận phản biện không hợp lệ.");
    return this.transition(id,actor,b.verdict==="approve"?"approve":"return",requiredText(b.rationale,"Cần lý do phản biện."));
  }
  @Roles("admin") @Post("question-versions/:id/publish")
  publish(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:Input) {
    if (b.rightsConfirmed!==true) throw new BadRequestException("Cần xác nhận đã kiểm tra nguồn và quyền sử dụng.");
    return this.transition(id,actor,"publish",requiredText(b.reason,"Cần ghi căn cứ kiểm tra nguồn."));
  }
  private transition(id:string,actor:Principal,action:"submit"|"approve"|"return"|"publish",reason?:string) {
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM question_versions WHERE id=${id} FOR UPDATE`;
      const v=await tx.questionVersion.findUnique({where:{id}});
      if (!v) throw new NotFoundException("Không tìm thấy bản đề.");
      const required=action==="submit"?"draft":action==="publish"?"approved":"review";
      if (action==="submit") {
        await permission(tx,actor.id,v.task,"author");
        if (v.authorId!==actor.id) throw new ForbiddenException("Chỉ tác giả được gửi bản đề.");
      } else if (action!=="publish") {
        await permission(tx,actor.id,v.task,"review");
        if (v.authorId===actor.id) throw new ForbiddenException("Tác giả không thể tự phản biện.");
      } else if (!v.authorId || !v.reviewerId || v.authorId===v.reviewerId || !v.rights || !v.source) throw new ConflictException("Thiếu phản biện độc lập hoặc căn cứ quyền sử dụng.");
      if (v.status!==required) throw new ConflictException("Trạng thái bản đề đã thay đổi.");
      let referenceData: Task1Reference|undefined;
      const reference=task1Reference(v);
      if (action!=="return" && reference) referenceData=validateTask1Material(v.imageUrl,reference);
      const status={submit:"review",approve:"approved",return:"draft",publish:"published"}[action];
      const changed=await tx.questionVersion.updateMany({where:{id,status:required},data:{status,referenceData,...(action==="submit"?{rationale:null,reviewerId:null}:{}),
        ...(["approve","return"].includes(action)?{reviewerId:actor.id,rationale:reason}:{})}});
      if (!changed.count) throw new ConflictException("Trạng thái bản đề đã thay đổi.");
      await tx.editorialEvent.create({data:{questionVersionId:id,actorId:actor.id,action,reason}});
      return {id,status};
    });
  }
}

