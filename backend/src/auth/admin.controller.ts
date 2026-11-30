import { BadRequestException, Body, ConflictException, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Put, Query } from "@nestjs/common";
import { accountProfile } from "./account-profile";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma.service";
import { CurrentUser, Principal, Roles } from "./access";
import { userFields } from "./session.middleware";
import { displayNameOf, emailOf, hashPassword, newPassword } from "./password";

const managedRoles = ["learner", "teacher"];
const linkedAccount = "Tài khoản có dữ liệu nghiệp vụ liên quan. Bạn có thể khóa tài khoản để giữ lịch sử.";

function reasonOf(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.length > 500)
    throw new BadRequestException("Nhập lý do thay đổi (tối đa 500 ký tự).");
  return value.trim();
}

function handleWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw new ConflictException("Email đã được sử dụng.");
    if (error.code === "P2003") throw new ConflictException(linkedAccount);
  }
  throw error;
}

async function lockAdministrators(tx: Prisma.TransactionClient, actorId: string) {
  // Use the same lock order for role changes, account deletion and permission grants.
  await tx.$queryRaw`SELECT id FROM users WHERE role='admin' ORDER BY id FOR UPDATE`;
  if (!await tx.user.findFirst({where:{id:actorId,role:"admin",active:true}, select:{id:true}}))
    throw new ForbiddenException();
}

@Roles("admin") @Controller("admin")
export class AdminUsersController {
  constructor(private readonly db:PrismaService){}
  @Get("accounts")
  async directory(@Query("role") role:string,@Query("q") search="",@Query("status") status="all",@Query("page") rawPage="1") {
    if (!["learner","teacher","admin"].includes(role) || typeof search!=="string" || search.length>254 ||
        !["all","active","locked"].includes(status) || !/^[1-9]\d{0,6}$/.test(rawPage))
      throw new BadRequestException("Bộ lọc tài khoản không hợp lệ.");
    const term=search.trim(),page=Number(rawPage),size=20;
    const where:Prisma.UserWhereInput={role,active:status==="all"?undefined:status==="active",
      OR:term?[{displayName:{contains:term}},{email:{contains:term.toLowerCase()}}]:undefined};
    return this.db.$transaction(async tx=>{
      const total=await tx.user.count({where});
      const current=Math.min(page,Math.max(1,Math.ceil(total/size)));
      const rows=await tx.user.findMany({where,skip:(current-1)*size,take:size,orderBy:[{createdAt:"desc"},{id:"asc"}],
        select:{...userFields,teachingGroups:role==="teacher"?{select:{id:true,name:true},orderBy:{name:"asc"}}:false}});
      return {rows,total,page:current,pages:Math.ceil(total/size)};
    });
  }
  @Get("users/:id") detail(@Param("id") id:string) {return accountProfile(this.db,id);}
  @Get("users") list(){return this.db.user.findMany({orderBy:{createdAt:"desc"},select:{...userFields,permissions:true}});}
  @Post("users")
  async create(@CurrentUser() actor: Principal, @Body() body: any) {
    const email = emailOf(body?.email);
    const displayName = displayNameOf(body.displayName);
    const role = body.role === undefined ? "learner" : body.role;
    if (!managedRoles.includes(role)) throw new BadRequestException("Vai trò không hợp lệ.");
    const passwordHash = await hashPassword(newPassword(body.password, body.confirmPassword));
    return this.db.$transaction(async tx => {
      await lockAdministrators(tx, actor.id);
      const user = await tx.user.create({data: {email, displayName, role, passwordHash}, select: userFields});
      await tx.accountEvent.create({data: {actorId: actor.id, subjectId: user.id, action: "create", reason: "Tạo tài khoản"}});
      return user;
    }).catch(handleWriteError);
  }
  @Patch("users/:id")
  change(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:any){
    const reason = reasonOf(b?.reason);
    const displayName = b.displayName === undefined ? undefined : displayNameOf(b.displayName);
    const email = b.email === undefined ? undefined : emailOf(b.email);
    if (Object.keys(b).some(key => !["displayName","email","active","role","reason"].includes(key)) ||
        (b.active !== undefined && typeof b.active !== "boolean") ||
        (b.role !== undefined && !managedRoles.includes(b.role)) || Object.keys(b).length === 1)
      throw new BadRequestException("Trường cập nhật hoặc giá trị không hợp lệ.");
    return this.db.$transaction(async tx=>{
      await lockAdministrators(tx, actor.id);
      await tx.$queryRaw`SELECT id FROM users WHERE id=${id} FOR UPDATE`;
      const before=await tx.user.findUnique({where:{id}});
      if(!before) throw new NotFoundException("Không tìm thấy tài khoản.");
      if(before.role==="admin" && before.active && (b.active===false || b.role) && await tx.user.count({where:{role:"admin",active:true}})<=1) throw new ConflictException("Cần giữ ít nhất một quản trị viên hoạt động.");
      const user=await tx.user.update({where:{id},data:{displayName,email,active:b.active,role:b.role},select:userFields});
      if(!user.active || user.role!==before.role || user.email!==before.email) await tx.session.deleteMany({where:{userId:id}});
      if(user.email!==before.email) await tx.passwordReset.deleteMany({where:{userId:id}});
      if(user.role!=="teacher") await tx.teacherPermission.deleteMany({where:{userId:id}});
      await tx.accountEvent.create({data:{actorId:actor.id,subjectId:id,reason,action:Object.keys(b).filter(key=>key!=="reason").join(", ") + `: ${before.role}/${before.active} → ${user.role}/${user.active}`}});
      return user;
    }).catch(handleWriteError);
  }
  @Delete("users/:id")
  remove(@CurrentUser() actor: Principal, @Param("id") id: string) {
    if (actor.id === id) throw new ConflictException("Không thể tự xóa tài khoản quản trị đang sử dụng.");
    return this.db.$transaction(async tx => {
      await lockAdministrators(tx, actor.id);
      await tx.$queryRaw`SELECT id FROM users WHERE id=${id} FOR UPDATE`;
      const target = await tx.user.findUnique({where:{id}, select:{
        _count:{select:{authoredVersions:true,reviewedVersions:true,teachingGroups:true,orderDecisions:true,resolvedTickets:true}}
      }});
      if (!target) throw new NotFoundException("Không tìm thấy tài khoản.");
      // Restrictive foreign keys protect other business records. Check nullable links
      // and historical IDs explicitly before the database can detach them.
      if (Object.values(target._count).some(count => count > 0) ||
          await tx.aiConfig.findFirst({where:{createdById:id}, select:{id:true}}) ||
          await tx.reviewEvent.findFirst({where:{teacherId:id}, select:{id:true}}))
        throw new ConflictException(linkedAccount);
      await tx.user.delete({where:{id}});
      await tx.accountEvent.create({data:{actorId:actor.id,subjectId:id,action:"delete",reason:"Xóa tài khoản"}});
      return {id};
    }).catch(handleWriteError);
  }
  @Put("teachers/:id/permissions")
  async permissions(@CurrentUser() actor:Principal,@Param("id") id:string,@Body() b:any){
    if(!["Task 1","Task 2"].includes(b?.task) || ["author","review","mark"].some(k=>typeof b[k]!=="boolean")) throw new BadRequestException("Kiểm tra Task và ba quyền giảng viên.");
    const {task,author,review,mark}=b;
    return this.db.$transaction(async tx=>{
      await lockAdministrators(tx, actor.id);
      await tx.$queryRaw`SELECT id FROM users WHERE id=${id} FOR UPDATE`;
      const teacher=await tx.user.findFirst({where:{id,active:true,role:"teacher"}});
      if(!teacher) throw new NotFoundException("Giảng viên chưa có quyền hoạt động.");
      const result=await tx.teacherPermission.upsert({where:{userId_task:{userId:id,task}},create:{userId:id,task,author,review,mark},update:{author,review,mark}});
      await tx.accountEvent.create({data:{actorId:actor.id,subjectId:id,action:"teacher_permissions",reason:JSON.stringify({task,author,review,mark})}});
      return result;
    });
  }
}

