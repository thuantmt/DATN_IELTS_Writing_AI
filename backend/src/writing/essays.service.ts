import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { AiService } from '../ai/ai.service';
import { hasQuestionAccess, metadata, publishedVersion, questionDetails } from './catalog.service';
import { task1Reference } from './task1-reference';

type Db = Prisma.TransactionClient;
const summary = {id:true, mode:true, createdAt:true, questionVersion:{select:metadata},
  draft:{select:{revision:true,savedAt:true}}, versions:{select:{id:true,versionNo:true,createdAt:true,draftRevision:true}, orderBy:{versionNo:'desc'}},
  assessmentSession:{select:{id:true,deadline:true,submittedAt:true,purpose:true}}} as const;
const sessionDetail = {essays:{select:{id:true,questionVersion:{select:metadata},versions:{select:{id:true,versionNo:true}}}}} as const;
const notFound = () => new NotFoundException('Không tìm thấy bài viết.');
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const validRevision = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;

async function snapshot(db: Db, essayId: string, effectiveTime: Date) {
  const draft = await db.draft.findUniqueOrThrow({where:{essayId}});
  if (!draft.text.trim()) return null;
  const previous = await db.essayVersion.findFirst({where:{essayId},orderBy:{versionNo:'desc'}});
  if (previous?.draftRevision === draft.revision) return previous;
  return db.essayVersion.create({data:{essayId, versionNo:(previous?.versionNo ?? 0)+1,
    parentVersionId:previous?.id, draftRevision:draft.revision, text:draft.text, contentHash:digest(draft.text), createdAt:effectiveTime}});
}

@Injectable()
export class EssaysService implements OnModuleInit, OnModuleDestroy {
  constructor(readonly db: PrismaService, private readonly ai: AiService) {}
  private timer?: NodeJS.Timeout;
  private sweeping = false;
  onModuleInit() {
    this.timer = setInterval(() => {
      if (this.sweeping) return;
      this.sweeping = true;
      this.closeExpired().catch(() => console.error('Không thể chốt phiên kiểm tra quá hạn.')).finally(() => {this.sweeping=false;});
    },10000);
    this.timer.unref();
  }
  onModuleDestroy() { clearInterval(this.timer); }

  async closeExpired(learnerId?: string) {
    const expired = await this.db.assessmentSession.findMany({where:{learnerId, submittedAt:null, deadline:{lte:new Date()}},
      orderBy:{deadline:'asc'}, take:100, select:{id:true,learnerId:true}});
    for (const s of expired) await this.finish(s.id,s.learnerId);
  }
  async list(learnerId:string, cursor?:string) {
    await this.closeExpired(learnerId);
    const rows = await this.db.essay.findMany({where:{learnerId}, orderBy:[{createdAt:'desc'},{id:'asc'}],
      ...(cursor ? {cursor:{id:cursor},skip:1} : {}),take:51,select:summary});
    return {items:rows.slice(0,50),nextCursor:rows.length>50 ? rows[49].id : null};
  }
  async detail(id:string, learnerId:string) {
    await this.closeExpired(learnerId);
    const result = await this.db.essay.findFirst({where:{id,learnerId},
      select:{
        ...summary, questionVersion:{select:questionDetails}, draft:true,
        assessmentSession:{select:{
          ...summary.assessmentSession.select,
          essays:{
            where:{learnerId},
            select:{id:true,questionVersion:{select:{task:true}}},
            orderBy:{questionVersion:{task:'asc'}},
          },
        }},
      },
    });
    if (!result) throw notFound();
    const activeAccess = await hasQuestionAccess(this.db, result.questionVersion, learnerId);
    const questionVersion=activeAccess ? result.questionVersion : {...result.questionVersion,
      prompt:'Quyền xem đề trong khóa đã hết hạn.',source:'',imageUrl:null,referenceData:null};
    return {...result,questionVersion:{...questionVersion, task1Reference:activeAccess ? task1Reference(questionVersion) : null},
      writable:activeAccess && !result.assessmentSession?.submittedAt,serverTime:new Date()};
  }
  async create(learnerId:string, input:Record<string,unknown>) {
    if (typeof input.questionVersionId !== 'string' || (input.mode && input.mode!=='practice') || input.sessionId)
      throw new BadRequestException('Chọn phiên bản đề luyện hợp lệ. Mở bài kiểm tra tại trang kiểm tra.');
    const questionVersionId = input.questionVersionId;
    return this.db.$transaction(async tx => {
      await publishedVersion(tx,questionVersionId,learnerId);
      return tx.essay.create({data:{learnerId,questionVersionId,draft:{create:{}}},select:{id:true}});
    });
  }

  // All session writes take the same session lock before checking the clock.
  private async lockEssay(tx:Db, id:string, learnerId:string) {
    const essay = await tx.essay.findFirst({where:{id,learnerId},select:{assessmentSessionId:true,questionVersion:{select:{premium:true,questionId:true}}}});
    if (!essay) throw notFound();
    if (essay.assessmentSessionId) {
      await tx.$queryRaw`SELECT id FROM assessment_sessions WHERE id = ${essay.assessmentSessionId} FOR UPDATE`;
      const s = await tx.assessmentSession.findUniqueOrThrow({where:{id:essay.assessmentSessionId}});
      if (s.submittedAt || s.deadline.getTime() <= Date.now()) throw new ConflictException('Phiên kiểm tra đã kết thúc.');
    }
    await tx.$queryRaw`SELECT id FROM essays WHERE id = ${id} FOR UPDATE`;
    if (!await hasQuestionAccess(tx,essay.questionVersion,learnerId)) throw new ForbiddenException('Quyền làm đề trong khóa đã hết hạn.');
    return essay;
  }
  async save(id:string, learnerId:string, input:Record<string,unknown>) {
    const {text,outline,expectedRevision} = input;
    if (typeof text !== 'string' || typeof outline !== 'string' || text.length>100000 || outline.length>20000 || !validRevision(expectedRevision))
      throw new BadRequestException('Bản nháp hoặc số revision không hợp lệ.');
    return this.db.$transaction(async tx=>{
      await this.lockEssay(tx,id,learnerId);
      const updated=await tx.draft.updateMany({where:{essayId:id,revision:expectedRevision},
        data:{text,outline,revision:{increment:1},savedAt:new Date()}});
      if (!updated.count) throw new ConflictException('Bản nháp đã thay đổi ở tab khác.');
      return tx.draft.findUniqueOrThrow({where:{essayId:id}});
    });
  }
  async versions(id:string,learnerId:string) {
    if (!await this.db.essay.findFirst({where:{id,learnerId},select:{id:true}})) throw notFound();
    await this.closeExpired(learnerId);
    const versions=await this.db.essayVersion.findMany({where:{essayId:id},orderBy:{versionNo:'desc'},
      include:{aiJobs:{where:{kind:'evaluation',status:'completed'},orderBy:{createdAt:'desc'},take:1,select:{explanation:true}}}});
    return versions.map(({aiJobs,...v})=>{
      const explanation=aiJobs[0]?.explanation as {priorities?:{code:string;evidence:string;suggestion:string}[]}|null;
      return {...v,issues:explanation?.priorities ?? null};
    });
  }
  async version(id:string,learnerId:string) {
    const v=await this.db.essayVersion.findFirst({where:{id,essay:{learnerId}}});
    if (!v) throw notFound();
    return v;
  }
  async submit(id:string,learnerId:string,input:Record<string,unknown>,key:string) {
    if (typeof key !== 'string' || !key.trim() || key.length>150 || !validRevision(input.draftRevision) ||
        (input.parentVersionId != null && typeof input.parentVersionId !== 'string')) throw new BadRequestException('Thiếu khóa chống gửi lặp hoặc revision hợp lệ.');
    const fingerprint=digest(JSON.stringify([id,input.draftRevision,input.parentVersionId ?? null]));
    return this.db.$transaction(async tx=>{
      // Serialize this actor/key across essays too. An ambiguous network retry returns the original version.
      await tx.$queryRaw`SELECT id FROM users WHERE id=${learnerId} FOR UPDATE`;
      const old = await tx.versionSubmissionKey.findUnique({where:{learnerId_key:{learnerId,key}},include:{version:true}});
      if (old) {
        if (old.fingerprint!==fingerprint) throw new ConflictException('Khóa gửi đã dùng cho nội dung khác.');
        return old.version;
      }
      const essay=await this.lockEssay(tx,id,learnerId);
      if (essay.assessmentSessionId) throw new BadRequestException('Nộp cả phiên tại trang kiểm tra.');
      const draft=await tx.draft.findUniqueOrThrow({where:{essayId:id}});
      if (draft.revision!==input.draftRevision) throw new ConflictException('Bản nháp đã thay đổi. Kiểm tra trước khi nộp.');
      const prior=await tx.essayVersion.findFirst({where:{essayId:id},orderBy:{versionNo:'desc'}});
      if (input.parentVersionId!=null && input.parentVersionId !== (prior?.draftRevision===draft.revision ? prior.parentVersionId : prior?.id))
        throw new ConflictException('Phiên bản gốc đã thay đổi.');
      const version=await snapshot(tx,id,new Date());
      if (!version) throw new BadRequestException('Hãy viết nội dung trước khi nộp.');
      await tx.versionSubmissionKey.create({data:{learnerId,key,fingerprint,versionId:version.id}});
      return version;
    });
  }
  async start(learnerId:string, input:Record<string,unknown>) {
    const {purpose,tasks=['Task 1','Task 2']}=input;
    if ((purpose!=='entry' && purpose!=='periodic') || !Array.isArray(tasks) || !tasks.length || tasks.length>2 ||
      tasks.some(t=>t!=='Task 1' && t!=='Task 2') || new Set(tasks).size!==tasks.length) throw new BadRequestException('Loại kiểm tra hoặc Task không hợp lệ.');
    await this.closeExpired(learnerId);
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${learnerId} FOR UPDATE`;
      const selected:string[]=[];
      for (const task of tasks) {
        const question = await tx.questionVersion.findFirst({where:{task,premium:false,status:'published',
          ...(purpose==='periodic' ? {question:{versions:{none:{essays:{some:{learnerId}}}}}} : {})},
          orderBy:[{versionNo:'desc'},{questionId:'asc'}],select:{id:true}});
        if (!question) throw new ConflictException('Kho đề chưa có đủ đề phù hợp cho lần kiểm tra này.');
        selected.push(question.id);
      }
      const minutes=tasks.length===2 ? 60 : tasks[0]==='Task 1' ? 20 : 40;
      return tx.assessmentSession.create({data:{learnerId,purpose,deadline:new Date(Date.now()+minutes*60000),essays:{create:
        selected.map(questionVersionId=>({learnerId,questionVersionId,mode:'test',draft:{create:{}}}))}},include:sessionDetail});
    });
  }
  async sessions(learnerId:string) {
    await this.closeExpired(learnerId);
    return this.db.assessmentSession.findMany({where:{learnerId},orderBy:{startedAt:'desc'},include:sessionDetail});
  }
  async finish(id:string,learnerId:string) {
    return this.db.$transaction(async tx=>{
      // Acquire the same owner lock used by manual grading before taking the session lock.
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${learnerId} FOR UPDATE`;
      await tx.$queryRaw`SELECT id FROM assessment_sessions WHERE id = ${id} AND learnerId = ${learnerId} FOR UPDATE`;
      const session=await tx.assessmentSession.findFirst({where:{id,learnerId},include:{essays:{select:{id:true}}}});
      if (!session) throw new NotFoundException('Không tìm thấy phiên kiểm tra.');
      if (!session.submittedAt) {
        const submittedAt=new Date(Math.min(session.deadline.getTime(),Date.now()));
        const versionIds: string[] = [];
        for (const essay of session.essays) {
          const version = await snapshot(tx,essay.id,submittedAt);
          if (version) versionIds.push(version.id);
        }
        await tx.assessmentSession.update({where:{id},data:{submittedAt}});
        if (versionIds.length && session.essays.length===2 && (session.purpose==='entry' || session.purpose==='periodic')) {
          await this.ai.enqueueAssessmentEvaluations(tx,learnerId,versionIds);
        }
      }
      return tx.assessmentSession.findUniqueOrThrow({where:{id},include:sessionDetail});
    });
  }
}
