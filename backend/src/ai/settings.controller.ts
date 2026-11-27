import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Patch, Post, ServiceUnavailableException } from "@nestjs/common";
import { Prisma, PrismaClient } from "@prisma/client";
import { CurrentUser, Principal, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { requiredText } from "./editorial.controller";
import { callProvider, configured, Context, ISSUE_CODES, readExplanation, readScoring, requireSource } from "./provider";

const labels=["Đáp ứng đề", "Tổng quan", "Phát triển ý", "Liên kết", "Từ vựng", "Ngữ pháp"];
export async function seedTaxonomy(db:PrismaClient) {
  const versions=await db.questionVersion.findMany({select:{topic:true,type:true}});
  const initial=[
    ...ISSUE_CODES.map((code,i)=>({kind:"issue",code,label:labels[i]})),
    ...[...new Set(versions.map(v=>v.topic))].map(code=>({kind:"topic",code,label:code})),
    ...[...new Set(versions.map(v=>v.type))].map(code=>({kind:"type",code,label:code})),
  ];
  await db.taxonomyItem.createMany({data:initial,skipDuplicates:true});
}
export async function configuredJob(db:Prisma.TransactionClient,ctx:Context) {
  const provider=configured();
  const active=await db.aiConfig.findFirst({where:{active:true}});
  const registered=await db.taxonomyItem.findMany({where:{kind:"issue"}});
  ctx.allowedCodes=registered.length?registered.filter(r=>r.active).map(r=>r.code):[...ISSUE_CODES];
  ctx.tutorInstructions=active?.instructions || "";
  return {model:active?.model || provider.model,providerBase:provider.base, configId:active?.id};
}
@Controller()
export class AiSettingsController {
  constructor(private db:PrismaService){}
  @Roles("admin","teacher") @Get("editorial/taxonomy")
  listTerms(){return this.db.taxonomyItem.findMany({orderBy:[{kind:"asc"},{label:"asc"}]});}
  @Roles("admin") @Post("admin/taxonomy")
  async createTerm(@Body() b:Record<string,unknown>){
    const kind=requiredText(b.kind,"Loại danh mục không hợp lệ.");
    if (!["topic","type","issue"].includes(kind)) throw new BadRequestException("Loại danh mục không hợp lệ.");
    const code=requiredText(b.code,"Cần mã ổn định.",80),label=requiredText(b.label,"Cần tên hiển thị.",120);
    if (kind==="issue" && !/^[a-z][a-z0-9-]*$/.test(code)) throw new BadRequestException("Mã lỗi dùng chữ Latin thường, số và dấu gạch ngang.");
    try {return await this.db.taxonomyItem.create({data:{kind,code,label}});}
    catch(e){if (e instanceof Prisma.PrismaClientKnownRequestError && e.code==="P2002") throw new ConflictException("Mã đã tồn tại."); throw e;}
  }
  @Roles("admin") @Patch("admin/taxonomy/:id")
  async changeTerm(@Param("id") id:string,@Body() b:Record<string,unknown>){
    const label=b.label===undefined?undefined:requiredText(b.label,"Tên hiển thị không hợp lệ.",120);
    if ((b.active!==undefined && typeof b.active!=="boolean") || (label===undefined && b.active===undefined)) throw new BadRequestException("Thay đổi không hợp lệ.");
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM operation_locks WHERE id='taxonomy' FOR UPDATE`;
      const row=await tx.taxonomyItem.findUnique({where:{id}});
      if(!row) throw new NotFoundException("Không tìm thấy danh mục.");
      if(row.kind==="issue" && row.active && b.active===false && await tx.taxonomyItem.count({where:{kind:"issue",active:true}})<=1)
        throw new ConflictException("Cần ít nhất một mã lỗi đang sử dụng.");
      return tx.taxonomyItem.update({where:{id},data:{label,active:b.active as boolean|undefined}});
    });
  }
  @Roles("admin") @Get("admin/ai-configs")
  async listConfigs(){
    return {configured:Boolean(process.env.AI_API_KEY && process.env.AI_MODEL),configs:await this.db.aiConfig.findMany({orderBy:{createdAt:"desc"}})};
  }
  @Roles("admin") @Post("admin/ai-configs")
  createConfig(@CurrentUser() actor:Principal,@Body() b:Record<string,unknown>){
    return this.db.aiConfig.create({data:{createdById:actor.id,label:requiredText(b.label,"Cần tên cấu hình.",100),
      model:requiredText(b.model,"Cần mã model.",150),instructions:requiredText(b.instructions,"Cần hướng dẫn góp ý.",2000)}});
  }
  @Roles("admin") @Post("admin/ai-configs/:id/test")
  async testConfig(@Param("id") id:string,@Body() b:Record<string,unknown>){
    const c=await this.db.aiConfig.findUnique({where:{id}});
    if(!c) throw new NotFoundException("Không tìm thấy cấu hình.");
    const provider=configured();
    const q=await this.db.questionVersion.findFirst({where:{id:requiredText(b.questionVersionId,"Cần chọn đề đã xuất bản."),status:"published"}});
    if(!q) throw new NotFoundException("Không tìm thấy đề.");
    const ctx:Context={task:q.task,prompt:q.prompt,source:q.source,imageUrl:q.imageUrl,referenceData:q.referenceData,language:"vi",
      tutorInstructions:c.instructions,text:requiredText(b.text,"Cần bài tham chiếu.",16000)};
    requireSource(ctx);
    const terms=await this.db.taxonomyItem.findMany({where:{kind:"issue",active:true},select:{code:true}});
    if(terms.length)ctx.allowedCodes=terms.map(t=>t.code);
    try {
      const args={ctx,configId:c.id,model:c.model,base:provider.base};
      const scoring=readScoring(await callProvider(this.db,{...args,stage:"scoring"}),ctx);
      const explanation=readExplanation(await callProvider(this.db,{...args,stage:"explanation",scoring}),ctx);
      await this.db.aiConfig.update({where:{id},data:{testedAt:new Date(),testedTask:ctx.task}});
      return {scoring,explanation};
    } catch { throw new ServiceUnavailableException("Chạy thử chưa đạt schema hai giai đoạn hoặc nhà cung cấp chưa phản hồi."); }
  }
  @Roles("admin") @Post("admin/ai-configs/:id/activate")
  activate(@Param("id") id:string){
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM operation_locks WHERE id='ai-config' FOR UPDATE`;
      const c=await tx.aiConfig.findUnique({where:{id}});
      if(!c) throw new NotFoundException("Không tìm thấy cấu hình.");
      if(!c.testedAt) throw new ConflictException("Cấu hình cần chạy thử hai giai đoạn thành công trước khi kích hoạt.");
      await tx.aiConfig.updateMany({where:{active:true},data:{active:false}});
      return tx.aiConfig.update({where:{id},data:{active:true,activatedAt:new Date()}});
    });
  }
}

