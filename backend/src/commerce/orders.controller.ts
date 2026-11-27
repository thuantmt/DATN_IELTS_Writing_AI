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
} from "@nestjs/common";
import { CurrentUser, Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import {
  Actor,
  Input,
  DAY,
  canMark,
  conflict,
  integer,
  keyField,
  lockOwner,
  optionalText,
  person,
  pageWindow,
  stringField,
  unavailable,
} from "./common";

@Controller()
export class OrdersController {
  constructor(private readonly db: PrismaService) {}

  @Get("products")
  products() {
    return this.db.product.findMany({
      orderBy: { kind: "desc" },
      include: {
        group: {
          select: {
            name: true,
            teacher: { select: person },
            _count: { select: { assignments: true } },
          },
        },
      },
    });
  }

  @Get("orders")
  @Roles("admin", "learner")
  orders(@CurrentUser() u: Actor,@Query("cursor") cursor?:string) {
    return this.db.order.findMany({
      ...pageWindow(cursor),
      where: u.role === "admin" ? {} : { learnerId: u.id },
      orderBy: [{createdAt:"desc"},{id:"asc"}],
      include: { learner: { select: person }, handledBy: { select: person } },
    });
  }

  @Post("orders")
  @Roles("learner")
  create(
    @CurrentUser() u: Actor,
    @Body() body: Input,
    @Headers("idempotency-key") header: string,
  ) {
    const key = keyField(header),
      productId = stringField(body.productId, "Sản phẩm");
    return this.db.$transaction(async (tx) => {
      await lockOwner(tx, u.id);
      const existing = await tx.order.findUnique({
        where: { learnerId_key: { learnerId: u.id, key } },
      });
      if (existing) {
        if (existing.productId !== productId)
          conflict("Mã thao tác đã dùng cho sản phẩm khác.");
        return existing;
      }
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) unavailable();
      const { kind, title, credits, durationDays, task, groupId } = product;
      if (
        groupId &&
        (await tx.enrollment.count({
          where: { learnerId: u.id, groupId, expiresAt: { gt: new Date() } },
        }))
      )
        conflict("Bạn đã có khóa đang hoạt động.");
      if (
        groupId &&
        (await tx.order.count({
          where: { learnerId: u.id, groupId, status: "pending" },
        }))
      )
        conflict("Bạn đã có đơn ghi danh đang chờ xác nhận.");
      return tx.order.create({
        data: {
          learnerId: u.id,
          productId,
          key,
          kind,
          title,
          credits,
          durationDays,
          task,
          groupId,
        },
      });
    });
  }

  @Post("admin/orders/:id/decision")
  @Roles("admin")
  decision(
    @CurrentUser() u: Actor,
    @Param("id") id: string,
    @Body() body: Input,
  ) {
    const status = body.status;
    if (status !== "confirmed" && status !== "rejected")
      throw new BadRequestException("Chọn xác nhận hoặc từ chối.");
    const reason = stringField(body.reason, "Lý do đối soát", 1500);
    const reference = optionalText(body.reference, "Mã giao dịch");
    return this.db.$transaction(async (tx) => {
      const head = await tx.order.findUnique({
        where: { id },
        select: { learnerId: true },
      });
      if (!head) unavailable();
      await lockOwner(tx, head.learnerId);
      const o = await tx.order.findUniqueOrThrow({ where: { id } });
      if (o.status !== "pending") {
        if (
          o.status === status &&
          o.reason === reason &&
          o.reference === reference
        )
          return o;
        conflict("Đơn đã được đối soát với một quyết định khác.");
      }
      const now = new Date();
      if (status === "confirmed") {
        const expiresAt = o.durationDays
          ? new Date(+now + o.durationDays * DAY)
          : null;
        if (o.kind === "course") {
          if (!expiresAt || !o.groupId) conflict("Đơn thiếu quyền lợi khóa.");
          if (
            await tx.enrollment.count({
              where: {
                learnerId: o.learnerId,
                groupId: o.groupId,
                expiresAt: { gt: now },
              },
            })
          )
            conflict("Người học đang có khóa còn hạn.");
          await tx.enrollment.create({
            data: {
              orderId: id,
              learnerId: o.learnerId,
              groupId: o.groupId,
              startsAt: now,
              expiresAt,
            },
          });
        }
        const grant = await tx.creditGrant.create({
          data: {
            orderId: id,
            learnerId: o.learnerId,
            kind: o.kind,
            task: o.task,
            issued: o.credits,
            remaining: o.credits,
            expiresAt,
          },
        });
        await tx.creditLedger.create({
          data: {
            grantId: grant.id,
            eventKey: "issue:" + id,
            delta: o.credits,
            reason: "order_confirmed",
          },
        });
      }
      return tx.order.update({
        where: { id },
        data: { status, reason, reference, handledById: u.id, handledAt: now },
      });
    });
  }

  @Get("me/credits")
  @Roles("learner")
  credits(@CurrentUser() u: Actor,@Query("cursor") cursor?:string) {
    return this.db.creditGrant.findMany({
      ...pageWindow(cursor),
      where: { learnerId: u.id },
      orderBy: { id: "asc" },
    });
  }

  @Get("me/enrollments")
  @Roles("learner")
  enrollments(@CurrentUser() u: Actor,@Query("cursor") cursor?:string) {
    return this.db.enrollment.findMany({
      ...pageWindow(cursor),
      where: { learnerId: u.id },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            courseTitle: true,
            teacher: { select: person },
          },
        },
      },
      orderBy: [{expiresAt:"desc"},{id:"asc"}],
    });
  }

  @Put("admin/products/:id")
  @Roles("admin")
  product(@Param("id") id: string, @Body() b: Input) {
    const credits = integer(b.credits, 1, 10, "Số lượt khóa");
    const durationDays = integer(b.durationDays, 28, 90, "Thời hạn khóa");
    return this.db.$transaction(async (tx) => {
      const p = await tx.product.findUnique({ where: { id } });
      if (!p || p.kind !== "course" || !p.groupId) unavailable();
      if (b.teacherId !== undefined) {
        const teacherId = optionalText(b.teacherId, "Giảng viên");
        if (teacherId && !(await canMark(tx, teacherId, "Task 2")))
          conflict("Giảng viên cần quyền chấm Task 2.");
        await tx.courseGroup.update({
          where: { id: p.groupId },
          data: { teacherId },
        });
      }
      return tx.product.update({
        where: { id },
        data: { credits, durationDays },
      });
    });
  }

  @Get("admin/markers")
  @Roles("admin")
  markers() {
    return this.db.teacherPermission.findMany({
      where: { mark: true, user: { active: true, role: "teacher" } },
      select: { task: true, user: { select: person } },
      orderBy: { userId: "asc" },
    });
  }
}
