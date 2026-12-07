import { Controller, Get } from "@nestjs/common";
import { Roles } from "../auth/access";
import { PrismaService } from "../prisma.service";
import {providerMetrics} from "../ai/usage";

@Controller()
export class OperationsController {
  constructor(private readonly db: PrismaService) {}
  @Get("admin/metrics")
  @Roles("admin")
  async metrics() {
    const [
      users,
      questions,
      orders,
      pendingOrders,
      requests,
      pendingReviews,
      openTickets,
    ] = await this.db.$transaction([
      this.db.user.count(),
      this.db.question.count(),
      this.db.order.count(),
      this.db.order.count({ where: { status: "pending" } }),
      this.db.reviewRequest.count(),
      this.db.reviewRequest.count({
        where: { status: { in: ["waiting", "marking"] } },
      }),
      this.db.supportTicket.count({ where: { status: "open" } }),
    ]);
    const [ai] = await this.db.$queryRaw<
      Array<{
        jobs: number;
        failures: number;
        retries: number;
        meanMs: number | null;
      }>
    >`
      SELECT CAST(COUNT(*) AS DOUBLE) AS jobs,
        CAST(COUNT(CASE WHEN status='failed' THEN 1 END) AS DOUBLE) AS failures,
        CAST(COALESCE(SUM(GREATEST(attempts - CASE WHEN scoring IS NULL THEN 1 ELSE 2 END, 0)),0) AS DOUBLE) AS retries,
        CAST(AVG(CASE WHEN status='completed' AND updatedAt > createdAt
          THEN TIMESTAMPDIFF(MICROSECOND,createdAt,updatedAt)/1000 END) AS DOUBLE) AS meanMs
      FROM ai_jobs`;
    return {
      users,
      questions,
      orders,
      pendingOrders,
      requests,
      pendingReviews,
      openTickets,
      aiJobs: ai.jobs,
      aiFailures: ai.failures,
      aiRetries: ai.retries,
      aiMeanMs: ai.meanMs,
      aiUsage: await providerMetrics(this.db),
    };
  }
}
