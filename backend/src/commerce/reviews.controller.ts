import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Put,
  Query,
  UnprocessableEntityException,
} from "@nestjs/common";
import { notify } from "./notifications";
import { CurrentUser, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import { gradingLength, requireGradableLength } from "../writing/word-count";
import {
  Actor,
  Input,
  Tx,
  DAY,
  canMark,
  conflict,
  keyField,
  lockOwner,
  lockReview,
  person,
  pageWindow,
  stringField,
  unavailable,
} from "./common";

const summary = {
  id: true,
  learnerId: true,
  essayVersionId: true,
  assignedTeacherId: true,
  creditGrantId: true,
  task: true,
  status: true,
  reason: true,
  createdAt: true,
  dueAt: true,
  returnedAt: true,
  assignedTeacher: { select: person },
  learner: { select: person },
  creditGrant: { select: { kind: true } },
  essayVersion: {
    select: {
      id: true,
      versionNo: true,
      essay: { select: { questionVersion: { select: { title: true } } } },
    },
  },
} as const;
const versionDetails = {
  include: { essay: { include: { questionVersion: true } } },
} as const;
async function marking(tx: Tx, id: string, u: Actor) {
  await lockReview(tx, id);
  const review = await tx.reviewRequest.findFirst({
    where: { id, assignedTeacherId: u.id },
  });
  if (!review || !(await canMark(tx, u.id, review.task))) unavailable();
  return review;
}

@Controller()
export class ReviewsController {
  constructor(private readonly db: PrismaService) {}

  @Get("me/review-versions")
  @Roles("learner")
  async versions(@CurrentUser() u: Actor,@Query("cursor") cursor?:string) {
    const rows = await this.db.essayVersion.findMany({
      ...pageWindow(cursor),
      where: { essay: { learnerId: u.id } },
      select: {
        id: true,
        versionNo: true,
        text: true,
        essay: {
          select: {
            id: true,
            mode: true,
            questionVersion: {
              select: { id: true, title: true, task: true, questionId: true },
            },
          },
        },
      },
      orderBy: [{createdAt:"desc"},{id:"asc"}],
    });
    return rows.map((v) => ({
      id: v.id,
      versionNo: v.versionNo,
      length: gradingLength(v.text, v.essay.questionVersion.task),
      mode: v.essay.mode,
      essayId: v.essay.id,
      title: v.essay.questionVersion.title,
      task: v.essay.questionVersion.task,
      questionVersionId: v.essay.questionVersion.id,
      questionId: v.essay.questionVersion.questionId,
    }));
  }

  @Post("review-requests")
  @Roles("learner")
  request(
    @CurrentUser() u: Actor,
    @Body() b: Input,
    @Headers("idempotency-key") header: string,
  ) {
    const key = keyField(header),
      essayVersionId = stringField(b.essayVersionId, "Phiên bản bài viết"),
      creditGrantId = stringField(b.creditGrantId, "Nguồn lượt");
    return this.db.$transaction(async (tx) => {
      await lockOwner(tx, u.id);
      const prior = await tx.reviewRequest.findUnique({
        where: { learnerId_key: { learnerId: u.id, key } },
      });
      if (prior) {
        if (
          prior.essayVersionId !== essayVersionId ||
          prior.creditGrantId !== creditGrantId
        )
          conflict("Mã thao tác đã dùng cho yêu cầu khác.");
        return prior;
      }
      const v = await tx.essayVersion.findFirst({
        where: { id: essayVersionId, essay: { learnerId: u.id } },
        ...versionDetails,
      });
      if (!v) unavailable();
      if (
        await tx.reviewRequest.count({
          where: { essayVersionId, status: { not: "cancelled" } },
        })
      )
        conflict("Phiên bản này đã được gửi chấm.");
      requireGradableLength(v.text);
      const task = v.essay.questionVersion.task;
      const grant = await tx.creditGrant.findFirst({
        where: { id: creditGrantId, learnerId: u.id },
        include: {
          order: { include: { enrollment: { include: { group: true } } } },
        },
      });
      if (!grant) unavailable();
      const now = new Date(),
        enrollment = grant.order.enrollment;
      if (
        (grant.task && grant.task !== task) ||
        (grant.kind === "course" &&
          (!enrollment || enrollment.expiresAt <= now))
      )
        conflict("Lượt không phù hợp với Task hoặc khóa đã hết hạn.");
      let assignedTeacherId: string | null = null;
      if (grant.kind === "course") {
        const teacherId = enrollment?.group.teacherId;
        if (!teacherId || !(await canMark(tx, teacherId, task))) {
          const reason = teacherId
            ? `Giảng viên phụ trách nhóm hiện chưa thể chấm ${task}.`
            : "Nhóm khóa chưa có giảng viên phụ trách.";
          throw new UnprocessableEntityException({
            code: "COURSE_TEACHER_UNAVAILABLE",
            message: `${reason} Lượt khóa của bạn được giữ nguyên. Hãy liên hệ bộ phận hỗ trợ.`,
          });
        }
        assignedTeacherId = teacherId;
      }
      const change = await tx.creditGrant.updateMany({
        where: {
          id: creditGrantId,
          remaining: { gt: 0 },
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        data: { remaining: { decrement: 1 } },
      });
      if (change.count !== 1)
        conflict("Nguồn lượt đã hết hạn hoặc không còn lượt.");
      const review = await tx.reviewRequest.create({
        data: {
          learnerId: u.id,
          essayVersionId,
          creditGrantId,
          task,
          assignedTeacherId,
          key,
          dueAt: new Date(+now + 2 * DAY),
        },
      });
      await tx.creditLedger.create({
        data: {
          grantId: creditGrantId,
          reviewId: review.id,
          eventKey: "debit:" + review.id,
          delta: -1,
          reason: "review_requested",
        },
      });
      if (assignedTeacherId)
        await notify(tx,"assign:"+review.id,[assignedTeacherId],{kind:"assignment",title:"Bạn được phân công chấm bài",body:task,target:"/teacher?review="+review.id});
      return review;
    });
  }

  @Get("review-requests")
  @Roles("learner", "teacher", "admin")
  async list(@CurrentUser() u: Actor,@Query("cursor") cursor?:string) {
    const where =
      u.role === "admin"
        ? {}
        : u.role === "learner"
          ? { learnerId: u.id }
          : {
              OR: [
                {assignedTeacherId:u.id},
                {assignedTeacherId:null,status:"waiting",creditGrant:{kind:"single"}},
              ],
              task: {
                in: (
                  await this.db.teacherPermission.findMany({
                    where: { userId: u.id, mark: true, user:{active:true,role:"teacher"} },
                    select: { task: true },
                  })
                ).map((p) => p.task),
              },
            };
    return this.db.reviewRequest.findMany({
      ...pageWindow(cursor),
      where,
      select: summary,
      orderBy: [{createdAt:"desc"},{id:"asc"}],
    });
  }
  @Get("review-requests/:id")
  @Roles("learner", "teacher")
  async detail(@CurrentUser() u: Actor, @Param("id") id: string) {
    const where =
      u.role === "learner"
        ? { id, learnerId: u.id }
        : { id, assignedTeacherId: u.id };
    const r = await this.db.reviewRequest.findFirst({
      where,
      select: {
        ...summary,
        evaluation: true,
        essayVersion: {
          select: {
            versionNo: true,
            text: true,
            essay: {
              select: {
                questionVersion: {
                  select: { task: true, prompt: true, title: true },
                },
              },
            },
          },
        },
      },
    });
    if (!r || (u.role === "teacher" && !(await canMark(this.db, u.id, r.task))))
      unavailable();
    return {
      ...r,
      evaluation:
        u.role === "teacher" || r.status === "returned" ? r.evaluation : null,
    };
  }

  @Post("review-requests/:id/claim")
  @Roles("teacher")
  claim(@CurrentUser() u: Actor, @Param("id") id: string) {
    return this.db.$transaction(async (tx) => {
      await lockReview(tx,id);
      const row=await tx.reviewRequest.findUnique({where:{id},include:{creditGrant:{select:{kind:true}}}});
      if (!row || !(await canMark(tx,u.id,row.task))) unavailable();
      const {creditGrant,...r}=row;
      const available = r.assignedTeacherId===null && r.status==="waiting" && creditGrant.kind==="single";
      if (r.assignedTeacherId!==u.id && !available) unavailable();
      if (r.status === "marking") return r;
      if (r.status !== "waiting") conflict("Yêu cầu không còn chờ chấm.");
      return tx.reviewRequest.update({
        where: { id },
        data: { status: "marking", assignedTeacherId:u.id },
      });
    });
  }

  @Put("review-requests/:id/evaluation-draft")
  @Roles("teacher")
  draft(@CurrentUser() u: Actor, @Param("id") id: string, @Body() b: Input) {
    const scores = b.scores;
    if (
      !Array.isArray(scores) ||
      scores.length !== 4 ||
      !scores.every(
        (n) =>
          typeof n === "number" && n >= 0 && n <= 9 && Number.isInteger(n * 2),
      )
    )
      throw new BadRequestException("Cần bốn điểm từ 0 đến 9 theo bước 0,5.");
    const rawEvidence = b.evidence ?? "";
    const evidence = typeof rawEvidence === "string" && !rawEvidence.trim()
      ? ""
      : stringField(rawEvidence, "Dẫn chứng", 3000),
      suggestion = stringField(b.suggestion, "Gợi ý", 3000),
      note = stringField(b.note, "Nhận xét", 3000);
    return this.db.$transaction(async (tx) => {
      const r = await marking(tx, id, u);
      if (r.status !== "marking")
        conflict("Chỉ lưu nhận xét trong khi đang chấm.");
      if (evidence) {
        const version = await tx.essayVersion.findUniqueOrThrow({
          where: { id: r.essayVersionId },
          select: { text: true },
        });
        if (!version.text.includes(evidence))
          throw new BadRequestException(
            "Không tìm thấy dẫn chứng trong bản đã gửi. Hãy chép lại đoạn trích từ bài viết hoặc để trống ô dẫn chứng.",
          );
      }
      const data = { scores: scores as number[], evidence, note, suggestion };
      return tx.teacherEvaluation.upsert({
        where: { reviewId: id },
        create: { reviewId: id, ...data },
        update: data,
      });
    });
  }

  @Post("review-requests/:id/publish")
  @Roles("teacher")
  publish(@CurrentUser() u: Actor, @Param("id") id: string) {
    return this.db.$transaction(async (tx) => {
      const r = await marking(tx, id, u);
      if (r.status === "returned") return r;
      if (
        r.status !== "marking" ||
        !(await tx.teacherEvaluation.count({ where: { reviewId: id } }))
      )
        conflict("Cần lưu đủ điểm, nhận xét và gợi ý sửa trước khi công bố.");
      const now = new Date();
      await notify(tx,"published:"+id,[r.learnerId],{kind:"feedback",title:"Bài "+r.task+" của bạn đã được chấm",body:"Xem điểm và nhận xét của giảng viên.",target:"/reviews?review="+id});
      await tx.teacherEvaluation.update({
        where: { reviewId: id },
        data: { publishedAt: now },
      });
      return tx.reviewRequest.update({
        where: { id },
        data: { status: "returned", returnedAt: now },
      });
    });
  }

  @Post("review-requests/:id/cancel")
  @Roles("admin")
  cancel(@CurrentUser() u: Actor, @Param("id") id: string, @Body() b: Input) {
    const reason = stringField(b.reason, "Lý do hủy", 1500);
    return this.db.$transaction(async (tx) => {
      await lockReview(tx, id);
      const r = await tx.reviewRequest.findUnique({ where: { id } });
      if (!r) unavailable();
      if (r.status === "cancelled") {
        if (r.reason !== reason) conflict("Yêu cầu đã hủy với lý do khác.");
        return r;
      }
      if (r.status === "returned") conflict("Không thể hủy bài đã trả.");
      await tx.creditGrant.update({
        where: { id: r.creditGrantId },
        data: { remaining: { increment: 1 } },
      });
      await tx.creditLedger.create({
        data: {
          grantId: r.creditGrantId,
          reviewId: id,
          eventKey: "refund:" + id,
          delta: 1,
          reason: "unable_to_assign",
        },
      });
      if (r.assignedTeacherId)
        await notify(tx,"cancel:"+id,[r.assignedTeacherId],{kind:"cancel",title:"Yêu cầu chấm đã được hủy",body:r.task+" · "+reason});
      await tx.reviewEvent.create({
        data: { reviewId: id, actorId: u.id, action: "cancel", reason },
      });
      return tx.reviewRequest.update({
        where: { id },
        data: { status: "cancelled", reason },
      });
    });
  }

  @Post("review-requests/:id/reassign")
  @Roles("admin")
  reassign(@CurrentUser() u: Actor, @Param("id") id: string, @Body() b: Input) {
    const teacherId = stringField(b.teacherId, "Giảng viên"),
      reason = stringField(b.reason, "Lý do điều phối", 1500);
    return this.db.$transaction(async (tx) => {
      await lockReview(tx, id);
      const r = await tx.reviewRequest.findUnique({ where: { id } });
      if (!r) unavailable();
      if (!["waiting", "marking"].includes(r.status))
        conflict("Yêu cầu đã đóng.");
      if (!(await canMark(tx, teacherId, r.task)))
        conflict("Giảng viên chưa có quyền chấm Task của bài này.");
      if (r.assignedTeacherId === teacherId) return r;
      await tx.teacherEvaluation.deleteMany({
        where: { reviewId: id, publishedAt: null },
      });
      const event = await tx.reviewEvent.create({
        data: {
          reviewId: id,
          actorId: u.id,
          action: "reassign",
          reason,
          teacherId,
        },
      });
      if (r.assignedTeacherId)
        await notify(tx,"out:"+event.id,[r.assignedTeacherId],{kind:"reassigned",title:"Bài chấm đã được chuyển cho giảng viên khác",body:r.task+" · "+reason});
      await notify(tx,"in:"+event.id,[teacherId],{kind:"assignment",title:"Bạn được phân công chấm bài",body:r.task+" · "+reason,target:"/teacher?review="+id});
      return tx.reviewRequest.update({
        where: { id },
        data: { assignedTeacherId: teacherId, status: "waiting" },
      });
    });
  }
}
