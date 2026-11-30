import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Post,
} from "@nestjs/common";
import { notify } from "./notifications";
import { CurrentUser, Principal, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import {
  Actor,
  Input,
  DAY,
  canMark,
  conflict,
  integer,
  isoDate,
  lockOwner,
  keyField,
  person,
  stringField,
  unavailable,
} from "./common";

export function dates(
  startsAt: Date,
  expiresAt: Date,
  a: { week: number; dueAt: Date | null; opensAt: Date | null },
) {
  return {
    opensAt: new Date(Math.max(+startsAt, a.opensAt?.getTime() ?? +startsAt)),
    dueAt: new Date(
      Math.min(+expiresAt, a.dueAt?.getTime() ?? +startsAt + a.week * 7 * DAY),
    ),
  };
}

@Controller()
export class GroupsController {
  constructor(private readonly db: PrismaService) {}
  @Get("teacher/groups")
  @Roles("teacher")
  async groups(@CurrentUser() u: Actor) {
    return (await canMark(this.db, u.id, "Task 2"))
      ? this.db.courseGroup.findMany({
          where: { teacherId: u.id },
          select: { id: true, name: true, courseTitle: true },
        })
      : [];
  }

  @Get("groups/:id/assignments")
  @Roles("learner", "teacher")
  async assignments(@CurrentUser() u: Actor, @Param("id") groupId: string) {
    const g = await this.db.courseGroup.findUnique({
      where: { id: groupId },
      select: {
        id: true,
        name: true,
        courseTitle: true,
        teacherId: true,
        teacher: { select: person },
      },
    });
    if (!g) unavailable();
    const teacher = u.role === "teacher";
    if (
      teacher &&
      (g.teacherId !== u.id || !(await canMark(this.db, u.id, "Task 2")))
    )
      unavailable();
    const enrollment = teacher
      ? null
      : await this.db.enrollment.findFirst({
          where: { groupId, learnerId: u.id },
          orderBy: { expiresAt: "desc" },
        });
    if (!teacher && !enrollment) unavailable();
    const assignments = await this.db.assignment.findMany({
      where: { groupId },
      orderBy: { week: "asc" },
      include: {
        questionVersion: {
          select: { id: true, title: true, questionId: true },
        },
        submissions: {
          where: teacher ? {} : { enrollmentId: enrollment!.id },
          select: {
            id: true,
            learner: { select: person },
            submittedAt: true,
            essayVersionId: true,
            enrollmentId: true,
          },
        },
      },
    });
    const members = teacher
      ? await this.db.enrollment.findMany({
          where: { groupId },
          select: {
            id: true,
            learner: { select: person },
            startsAt: true,
            expiresAt: true,
          },
          orderBy: { startsAt: "desc" },
        })
      : [];
    const exercises = await this.db.groupExercise.findMany({
      where: {enrollment:teacher ? {groupId} : {groupId,learnerId:u.id}},
      select:{id:true,enrollmentId:true,instruction:true,answer:true,submittedAt:true,questionVersion:{select:{title:true}}},
      orderBy:{createdAt:"desc"},
    });
    return {
      group: g,
      exercises,
      enrollment,
      members,
      assignments: assignments.map((a) => ({
        ...a,
        ...(enrollment
          ? dates(enrollment.startsAt, enrollment.expiresAt, a)
          : {}),
      })),
    };
  }

  @Post("groups/:id/exercises")
  @Roles("teacher")
  assignExercise(@CurrentUser() teacher: Actor,@Param("id") groupId:string,@Body() body:Input,@Headers("idempotency-key") rawKey:string){
    const key=keyField(rawKey),enrollmentId=stringField(body.enrollmentId,"Học viên"),questionVersionId=stringField(body.questionVersionId,"Phiên bản đề");
    const instruction=stringField(body.instruction,"Nội dung bài bổ trợ",3000);
    return this.db.$transaction(async tx=>{
      await lockOwner(tx,teacher.id);
      const enrollment=await tx.enrollment.findFirst({where:{id:enrollmentId,groupId,group:{teacherId:teacher.id}}});
      if(!enrollment || !(await canMark(tx,teacher.id,"Task 2"))) unavailable();
      const previous=await tx.groupExercise.findUnique({where:{teacherId_key:{teacherId:teacher.id,key}}});
      if(previous){
        if(previous.enrollmentId!==enrollmentId || previous.questionVersionId!==questionVersionId || previous.instruction!==instruction)conflict("Mã thao tác đã được dùng cho bài khác.");
        return previous;
      }
      if(enrollment.expiresAt<=new Date())conflict("Khóa học đã hết hạn.");
      const week=await tx.assignment.findFirst({where:{groupId,questionVersionId}});
      if(!week)unavailable();
      return tx.groupExercise.create({data:{teacherId:teacher.id,enrollmentId,questionVersionId,key,instruction}});
    });
  }

  @Post("group-exercises/:id/answer")
  @Roles("learner")
  answerExercise(@CurrentUser() learner:Actor,@Param("id") id:string,@Body() body:Input){
    const answer=stringField(body.answer,"Bài làm bổ trợ",12000);
    return this.db.$transaction(async tx=>{
      await lockOwner(tx,learner.id);
      const exercise=await tx.groupExercise.findFirst({where:{id,enrollment:{learnerId:learner.id}},include:{enrollment:{select:{expiresAt:true}}}});
      if(!exercise)unavailable();
      if(exercise.submittedAt){
        if(exercise.answer!==answer)conflict("Bài bổ trợ đã được nộp.");
        return {id,submittedAt:exercise.submittedAt};
      }
      if(exercise.enrollment.expiresAt<=new Date())conflict("Khóa học đã hết hạn.");
      return tx.groupExercise.update({where:{id},data:{answer,submittedAt:new Date()},select:{id:true,submittedAt:true}});
    });
  }

  @Post("groups/:id/assignments")
  @Roles("teacher")
  schedule(
    @CurrentUser() u: Actor,
    @Param("id") groupId: string,
    @Body() b: Input,
  ) {
    const title = stringField(b.title, "Tên bài tuần"),
      week = integer(b.week, 1, 4, "Tuần"),
      questionVersionId = stringField(b.questionVersionId, "Bản đề");
    const mode = b.mode;
    if (mode !== "practice" && mode !== "test")
      throw new BadRequestException("Chế độ bài giao chưa hợp lệ.");
    const opensAt = isoDate(b.opensAt, "Giờ mở"),
      dueAt = isoDate(b.dueAt, "Hạn nộp");
    if (+opensAt >= +dueAt || +dueAt <= Date.now())
      throw new BadRequestException(
        "Hạn nộp phải sau giờ mở và sau thời điểm hiện tại.",
      );
    return this.db.$transaction(async (tx) => {
      const group = await tx.courseGroup.findFirst({
        where: { id: groupId, teacherId: u.id },
      });
      if (!group || !(await canMark(tx, u.id, "Task 2"))) unavailable();
      if (
        !(await tx.enrollment.count({
          where: { groupId, expiresAt: { gt: new Date() } },
        }))
      )
        conflict("Nhóm chưa có ghi danh còn hiệu lực.");
      const question = await tx.questionVersion.findFirst({
        where: { id: questionVersionId, status: "published", task: "Task 2" },
      });
      if (!question)
        throw new BadRequestException("Chọn một bản đề Task 2 đã xuất bản.");
      await tx.$queryRaw`SELECT id FROM assignments WHERE groupId = ${groupId} AND week = ${week} FOR UPDATE`;
      const prior = await tx.assignment.findUnique({
        where: { groupId_week: { groupId, week } },
        include: { _count: { select: { submissions: true } } },
      });
      if (
        prior &&
        prior._count.submissions &&
        (prior.questionVersionId !== questionVersionId || prior.mode !== mode)
      )
        conflict("Bài tuần đã có biên nhận. Hãy giữ nguyên đề và chế độ.");
      return tx.assignment.upsert({
        where: { groupId_week: { groupId, week } },
        create: {
          title,
          week,
          groupId,
          questionVersionId,
          mode,
          opensAt,
          dueAt,
        },
        update: { title, questionVersionId, mode, opensAt, dueAt },
      });
    });
  }

  @Get("teacher/assignment-questions")
  @Roles("teacher")
  async choices(@CurrentUser() u: Actor) {
    if (!(await canMark(this.db, u.id, "Task 2")))
      throw new ForbiddenException("Cần quyền Task 2.");
    return this.db.questionVersion.findMany({
      where: { task: "Task 2", status: "published" },
      select: { id: true, title: true, versionNo: true },
      orderBy: { title: "asc" },
    });
  }

  @Post("assignments/:id/start")
  @Roles("learner")
  start(@CurrentUser() u: Actor, @Param("id") id: string) {
    return this.db.$transaction(async (tx) => {
      await lockOwner(tx, u.id);
      await tx.$queryRaw`SELECT id FROM assignments WHERE id = ${id} FOR UPDATE`;
      const assignment = await tx.assignment.findUnique({
        where: { id },
        include: { questionVersion: { select: { status: true } } },
      });
      if (!assignment || assignment.questionVersion.status !== "published")
        unavailable();
      const enrollment = await tx.enrollment.findFirst({
        where: { groupId: assignment.groupId, learnerId: u.id },
        orderBy: { expiresAt: "desc" },
      });
      if (!enrollment) unavailable();
      const now = new Date();
      const { opensAt, dueAt } = dates(
        enrollment.startsAt,
        enrollment.expiresAt,
        assignment,
      );
      if (now < opensAt || now >= dueAt)
        throw new ForbiddenException("Ngoài thời gian làm bài tuần.");
      const data = {
        learnerId: u.id,
        questionVersionId: assignment.questionVersionId,
        mode: assignment.mode,
        draft: { create: {} },
      };
      if (assignment.mode === "practice")
        return tx.essay.create({ data, select: { id: true } });
      const session = await tx.assessmentSession.create({
        data: {
          learnerId: u.id,
          purpose: "weekly",
          startedAt: now,
          deadline: new Date(Math.min(+dueAt, +now + 40 * 60_000)),
          essays: { create: data },
        },
        select: { essays: { select: { id: true } } },
      });
      return session.essays[0];
    });
  }

  @Post("assignments/:id/submissions")
  @Roles("learner")
  submit(
    @CurrentUser() u: Principal,
    @Param("id") assignmentId: string,
    @Body() b: Input,
  ) {
    const essayVersionId = stringField(b.essayVersionId, "Phiên bản bài viết");
    return this.db.$transaction(async (tx) => {
      await lockOwner(tx, u.id);
      await tx.$queryRaw`SELECT id FROM assignments WHERE id = ${assignmentId} FOR UPDATE`;
      const a = await tx.assignment.findUnique({ where: { id: assignmentId } });
      if (!a) unavailable();
      const enrollment = await tx.enrollment.findFirst({
        where: { learnerId: u.id, groupId: a.groupId },
        orderBy: { expiresAt: "desc" },
      });
      if (!enrollment) unavailable();
      const prior = await tx.assignmentSubmission.findUnique({
        where: {
          assignmentId_enrollmentId: {
            assignmentId,
            enrollmentId: enrollment.id,
          },
        },
      });
      if (prior?.essayVersionId === essayVersionId) return prior;
      const now = new Date(),
        { opensAt, dueAt } = dates(
          enrollment.startsAt,
          enrollment.expiresAt,
          a,
        );
      if (now < opensAt || now >= dueAt)
        throw new ForbiddenException("Ngoài thời gian nộp bài của khóa.");
      if (prior) conflict("Bài tuần đã có một phiên bản được xác nhận.");
      const v = await tx.essayVersion.findFirst({
        where: {
          id: essayVersionId,
          essay: {
            learnerId: u.id,
            questionVersionId: a.questionVersionId,
            mode: a.mode,
          },
        },
      });
      if (!v) unavailable();
      const group = await tx.courseGroup.findUniqueOrThrow({where:{id:a.groupId}});
      if (group.teacherId) await notify(tx,"submission:"+enrollment.id+":"+assignmentId,[group.teacherId],{
        kind:"submission", title:"Học viên đã nộp bài tuần", body:u.displayName+" · "+group.name+" · "+a.title,
        target:"/teacher/group?assignment="+assignmentId,
      });
      return tx.assignmentSubmission.create({
        data: {
          assignmentId,
          enrollmentId: enrollment.id,
          learnerId: u.id,
          essayVersionId,
        },
      });
    });
  }
}
