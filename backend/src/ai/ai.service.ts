import {
  BadRequestException, ConflictException, ForbiddenException, HttpException,
  Injectable, NotFoundException, OnModuleDestroy, OnModuleInit
} from "@nestjs/common";
import { AiJob, Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma.service";
import { hasQuestionAccess } from "../writing/catalog.service";
import { gradingLength, requireGradableLength } from "../writing/word-count";
import { configuredJob } from "./settings.controller";
import {
  boundedEnv, callProvider, configured, Context, hash, PROMPT_VERSION, readExplanation,
  readScoring, requireSource, RUBRIC_VERSION, ProviderOutputError
} from "./provider";

const essayContext = {draft:true, questionVersion:true, assessmentSession:true, learner:{select:{preferences:{select:{feedbackLanguage:true}}}}} as const;
type EssayContext = Prisma.EssayGetPayload<{include:typeof essayContext}>;
export const jobView = {
  id:true, essayVersionId:true, conversationId:true, kind:true, stage:true, status:true, question:true,
  selectedText:true, selectedRange:true, answer:true, partialAnswer:true, scoring:true, explanation:true, errorCode:true, model:true,
  promptVersion:true, rubricVersion:true, createdAt:true, updatedAt:true, attempts:true,
} as const;
function inputJson(data: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(data)) as Prisma.InputJsonValue;
}
function validateOpen(essay: EssayContext) {
  if (essay.mode === "test" && !essay.assessmentSession?.submittedAt)
    throw new ForbiddenException("Trợ giúp AI chỉ mở sau khi đã nộp toàn bộ phiên kiểm tra.");
}
function context(essay:EssayContext, text:string):Context {
  const q = essay.questionVersion;
  return {task:q.task,prompt:q.prompt,source:q.source,referenceData:q.referenceData,imageUrl:q.imageUrl,
    text,language:essay.learner.preferences?.feedbackLanguage || "vi"};
}
function evaluationKey(ownerId:string,versionId:string) {
  return {ownerId_operationKey:{ownerId,operationKey:"evaluate:"+versionId}};
}
function checkId(value:unknown, label:string): string {
  if (typeof value !== "string" || !value.trim() || value.length>200) throw new BadRequestException(label);
  return value;
}
function checkRange(value:unknown) {
  const {start,end}=(value ?? {}) as {start?:unknown;end?:unknown};
  if (typeof start!=="number" || typeof end!=="number" || !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) || start<0 || end<=start) {
    throw new BadRequestException("Vị trí đoạn được chọn không hợp lệ.");
  }
  return {start,end};
}
function checkContext(revision:unknown, versionId:unknown) {
  if (versionId !== undefined && versionId !== null && versionId !== "") {
    if (revision !== undefined && revision !== null) throw new BadRequestException("Chỉ chọn một bản nộp hoặc một revision.");
    const id=checkId(versionId,"Phiên bản không hợp lệ.");
    return {contextKey:"v:"+id, essayVersionId:id, revision:null};
  }
  if (typeof revision!=="number" || !Number.isInteger(revision) || revision<0) throw new BadRequestException("Cần revision nháp đã lưu.");
  return {contextKey:"d:"+revision, essayVersionId:null, revision};
}
@Injectable()
export class AiService implements OnModuleInit, OnModuleDestroy {
  private timer?:ReturnType<typeof setInterval>;
  private running = false;
  private closed = false;
  constructor(private readonly db:PrismaService) {}
  onModuleInit() {
    this.timer=setInterval(()=>{ void this.pump(); }, 900);
    this.timer.unref();
  }
  onModuleDestroy() { this.closed=true; clearInterval(this.timer); }

  async contexts(ownerId:string,essayId:string) {
    const essay=await this.db.essay.findFirst({where:{id:essayId,learnerId:ownerId},include:essayContext});
    if (!essay) throw new NotFoundException("Không tìm thấy bài viết.");
    validateOpen(essay);
    return this.db.aiConversation.findMany({where:{essayId,jobs:{some:{}}},select:{id:true,revision:true,essayVersionId:true,contextKey:true,createdAt:true},orderBy:{createdAt:"desc"}});
  }
  async conversation(ownerId:string, body:{essayId?:unknown; essayVersionId?:unknown; draftRevision?:unknown}, create:boolean) {
    const essayId=checkId(body.essayId,"Thiếu mã bài viết.");
    const point=checkContext(body.draftRevision,body.essayVersionId);
    const essay=await this.db.essay.findFirst({where:{id:essayId,learnerId:ownerId},include:essayContext});
    if (!essay) throw new NotFoundException("Không tìm thấy bài viết.");
    validateOpen(essay);
    const where={essayId_contextKey:{essayId,contextKey:point.contextKey}};
    const include={jobs:{select:jobView,orderBy:{createdAt:"asc" as const}}};
    const existing=await this.db.aiConversation.findUnique({where,include});
    if (existing) return {id:existing.id,...point,jobs:existing.jobs};
    if (!create) return {id:null,...point,jobs:[]};
    if (!await hasQuestionAccess(this.db,essay.questionVersion,ownerId)) throw new ForbiddenException("Quyền luyện đề này đã hết hạn.");
    let text:string;
    if (point.essayVersionId) {
      const version=await this.db.essayVersion.findFirst({where:{id:point.essayVersionId,essayId}});
      if (!version) throw new NotFoundException("Không tìm thấy phiên bản.");
      text=version.text;
    } else {
      if (!essay.draft || essay.draft.revision!==point.revision) throw new ConflictException("Bản nháp đã thay đổi. Hãy dùng revision mới nhất.");
      text=essay.draft.text;
    }
    const saved=await this.db.aiConversation.upsert({where,create:{essayId,...point,text},update:{},include});
    return {id:saved.id,...point,jobs:saved.jobs};
  }
  private async withinQuota(tx:Prisma.TransactionClient,ownerId:string) {
    const since=new Date(Date.now()-3600000);
    const usage=await tx.aiJob.count({where:{ownerId,createdAt:{gte:since}}});
    if (usage>=boundedEnv("AI_MAX_REQUESTS_PER_HOUR",24,1000)) throw new HttpException("Đã đạt giới hạn yêu cầu AI trong giờ này.",429);
  }
  private prior(job:AiJob, digest:string) {
    if (job.requestHash!==digest) throw new ConflictException("Khóa gửi đã dùng cho nội dung khác.");
    return {jobId:job.id,essayVersionId:job.essayVersionId,conversationId:job.conversationId};
  }
  async chat(ownerId:string,id:string,body:{text?:unknown; selectedText?:unknown; selectedRange?:unknown; draftRevision?:unknown}, key:unknown) {
    const question=body.text, selectedText=body.selectedText ?? "";
    if (typeof question!=="string" || !question.trim() || question.length>3000 || typeof selectedText!=="string" || selectedText.length>10000) throw new BadRequestException("Câu hỏi hoặc đoạn đã chọn không hợp lệ.");
    const operationKey="message:"+checkId(key,"Thiếu Idempotency-Key.");
    const range=body.selectedRange===undefined ? undefined : checkRange(body.selectedRange);
    const identity=[id,question,selectedText,body.draftRevision];
    const digest=hash(range ? [...identity,range] : identity);
    return this.db.$transaction(async tx=>{
      const chat=await tx.aiConversation.findFirst({where:{id,essay:{learnerId:ownerId}},include:{essay:{include:essayContext},essayVersion:{select:{id:true,versionNo:true}}}});
      if (!chat) throw new NotFoundException("Không tìm thấy hội thoại.");
      validateOpen(chat.essay);
      const where={ownerId_operationKey:{ownerId,operationKey}};
      await tx.$queryRaw`SELECT id FROM users WHERE id=${ownerId} FOR UPDATE`;
      const previous=await tx.aiJob.findUnique({where});
      if (previous) return this.prior(previous,digest);
      await this.withinQuota(tx,ownerId);
      if (!await hasQuestionAccess(tx,chat.essay.questionVersion,ownerId)) throw new ForbiddenException("Quyền luyện đề này đã hết hạn.");
      if (chat.revision!==null && (chat.revision!==body.draftRevision || chat.essay.draft?.revision!==chat.revision))
        throw new ConflictException("Bản nháp đã thay đổi. Hãy gửi câu hỏi từ revision mới nhất.");
      const selectionMatches=range
        ? !!selectedText && range.end<=chat.text.length && chat.text.slice(range.start,range.end)===selectedText
        : !selectedText || chat.text.includes(selectedText);
      if (!selectionMatches) throw new BadRequestException("Đoạn được chọn không khớp với vị trí trong bản đang hỏi.");
      if (await tx.aiJob.count({where:{conversationId:id,status:{in:["queued","processing"]}}})) throw new ConflictException("Hội thoại còn một câu hỏi đang xử lý.");
      const ctx=context(chat.essay,chat.text);
      if (chat.essayVersion) {
        const version = chat.essayVersion;
        const evaluation = await tx.aiJob.findFirst({
          where: {ownerId, essayVersionId: version.id, kind: "evaluation", operationKey: "evaluate:" + version.id},
          select: {scoring: true},
        });
        ctx.submittedVersion = {
          id: version.id, number: version.versionNo,
          aiScores: evaluation?.scoring ? readScoring(evaluation.scoring, ctx) : null,
        };
      }
      const cfg=await configuredJob(tx,ctx);
      const history=await tx.aiJob.findMany({where:{conversationId:id,status:"completed"},orderBy:{createdAt:"desc"},take:4,select:{question:true,answer:true}});
      ctx.history=history.reverse();
      const job=await tx.aiJob.create({data:{ownerId, operationKey, requestHash:digest, kind:"chat",stage:"chat",
        conversationId:id,essayVersionId:chat.essayVersionId, input:inputJson(ctx), ...cfg,
        question:question.trim(),selectedText:selectedText||null,
        selectedRange:range && {...range,contextKey:chat.contextKey},promptVersion:PROMPT_VERSION,rubricVersion:RUBRIC_VERSION}});
      return this.prior(job,digest);
    });
  }
  async evaluation(ownerId:string,version:unknown,create:boolean,includeLength=false) {
    const id=checkId(version,"Thiếu phiên bản bài viết.");
    const v=await this.db.essayVersion.findFirst({where:{id,essay:{learnerId:ownerId}},include:{essay:{include:essayContext}}});
    if (!v) throw new NotFoundException("Không tìm thấy bản đã nộp.");
    validateOpen(v.essay);
    if (!create) {
      const job=await this.db.aiJob.findUnique({where:evaluationKey(ownerId,id),select:jobView});
      return includeLength ? {job,length:gradingLength(v.text,v.essay.questionVersion.task)} : job;
    }
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM users WHERE id=${ownerId} FOR UPDATE`;
      const job=await this.enqueueEvaluation(tx,ownerId,id,v.essay,v.text);
      return {jobId:job.id,essayVersionId:id};
    });
  }
  // The caller holds the learner lock for quota checks and for manual/automatic deduplication.
  private async enqueueEvaluation(tx:Prisma.TransactionClient,ownerId:string,id:string,essay:EssayContext,text:string) {
    const where=evaluationKey(ownerId,id);
    const previous=await tx.aiJob.findUnique({where,select:{id:true}});
    if(previous) return previous;
    requireGradableLength(text);
    const ctx={...context(essay,text),referenceData:requireSource(essay.questionVersion)};
    await this.withinQuota(tx,ownerId);
    const cfg=await configuredJob(tx,ctx);
    return tx.aiJob.create({data:{...where.ownerId_operationKey,requestHash:hash(id),kind:"evaluation",
      essayVersionId:id,input:inputJson(ctx),stage:"scoring",...cfg,promptVersion:PROMPT_VERSION,rubricVersion:RUBRIC_VERSION},select:{id:true}});
  }
  async enqueueAssessmentEvaluations(tx:Prisma.TransactionClient,ownerId:string,versionIds:string[]) {
    const versions=await tx.essayVersion.findMany({where:{id:{in:versionIds},essay:{learnerId:ownerId}},
      include:{essay:{include:essayContext}}});
    for (const version of versions) {
      try {
        await this.enqueueEvaluation(tx,ownerId,version.id,version.essay,version.text);
      } catch (error) {
        // An ineligible submission, unavailable configuration or exhausted quota must not undo hand-in.
        if (!(error instanceof HttpException) || ![422,429,503].includes(error.getStatus())) throw error;
      }
    }
  }
  async get(ownerId:string,id:string) {
    const job=await this.db.aiJob.findFirst({where:{id,ownerId},select:jobView});
    if (!job) throw new NotFoundException("Không tìm thấy yêu cầu AI.");
    return job;
  }
  async retry(ownerId:string,id:string,stage:unknown) {
    const job=await this.get(ownerId,id);
    if (job.status!=="failed" || job.stage!==stage) throw new ConflictException("Chỉ thử lại đúng giai đoạn đang lỗi.");
    configured();
    if (job.attempts>=6) throw new HttpException("Đã hết số lần thử cho yêu cầu này.",429);
    const result=await this.db.aiJob.updateMany({where:{id,ownerId,status:"failed",stage:job.stage,attempts:job.attempts},
      data:{status:"queued",errorCode:null,lease:null,leaseUntil:null,partialAnswer:null}});
    if (result.count!==1) throw new ConflictException("Yêu cầu đã được xử lý.");
    return {jobId:id,essayVersionId:job.essayVersionId,conversationId:job.conversationId};
  }
  private async pump() {
    if (this.running || this.closed) return;
    // Workers sharing a database may use different provider endpoints.
    // A server without credentials must not claim work it cannot execute.
    let providerBase:string;
    try {providerBase=configured().base;} catch {return;}
    this.running=true;
    try {
      const now=new Date();
      const pending={providerBase,OR:[{status:"queued"},{status:"processing",leaseUntil:{lt:now}}]};
      const job=await this.db.aiJob.findFirst({where:pending,orderBy:{createdAt:"asc"}});
      if (!job) return;
      const lease=randomUUID();
      const leaseUntil=new Date(Date.now()+boundedEnv("AI_TIMEOUT_MS",45000,180000)+20000);
      const claimed=await this.db.aiJob.updateMany({where:{id:job.id,...pending},data:{status:"processing",lease,leaseUntil,attempts:{increment:1},partialAnswer:null}});
      if (!claimed.count) return;
      const where={id:job.id,lease,status:"processing"};
      try {
        if (job.attempts>=6) throw Error("ATTEMPTS");
        const ctx=job.input as unknown as Context;
        const scoringForProvider=job.stage==="explanation" && job.scoring ? readScoring(job.scoring,ctx) : undefined;
        let lastUpdate=0;
        const value=await callProvider(this.db,{ctx,jobId:job.id,configId:job.configId,stage:job.stage as "chat"|"scoring"|"explanation",model:job.model,base:job.providerBase,question:job.question,
          selectedText:job.selectedText,scoring:scoringForProvider,promptVersion:job.promptVersion,onChunk:async answer=>{
            if (Date.now()-lastUpdate<220) return;
            lastUpdate=Date.now();
            const result=await this.db.aiJob.updateMany({where,data:{partialAnswer:answer}});
            if (!result.count) throw Error("LEASE_LOST");
          }});
        const clear={lease:null,leaseUntil:null,errorCode:null,partialAnswer:null};
        if (job.stage==="scoring") {
          const scoring=readScoring(value,ctx,job.essayVersionId ?? undefined);
          await this.db.aiJob.updateMany({where,data:{...clear,scoring:inputJson(scoring),stage:"explanation",status:"queued"}});
        } else if (job.stage==="explanation") {
          const explanation=readExplanation(value,ctx,job.essayVersionId ?? undefined);
          await this.db.aiJob.updateMany({where,data:{...clear,explanation:inputJson(explanation),status:"completed"}});
        } else {
          await this.db.aiJob.updateMany({where,data:{...clear,answer:value as string,status:"completed"}});
        }
      } catch(error) {
        const msg=error instanceof Error ? error.message : "";
        const code=error instanceof ProviderOutputError || ["INVALID_OUTPUT","CONFIG_CHANGED","ATTEMPTS"].includes(msg) ? msg : "AI_UNAVAILABLE";
        await this.db.aiJob.updateMany({where,data:{status:"failed",errorCode:code,lease:null,leaseUntil:null,partialAnswer:null}});
      }
    } catch {
      // A transient DB outage is retried by the next polling cycle. Leases recover abandoned work.
    } finally { this.running=false; }
  }
}

