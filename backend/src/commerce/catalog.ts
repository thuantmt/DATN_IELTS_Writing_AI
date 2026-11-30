import { PrismaClient } from "@prisma/client";

// Stable program content, with no accounts, submissions, scores or entitlements.
export async function seedCommerce(db: PrismaClient) {
  await db.$transaction(async (tx) => {
    const group = await tx.courseGroup.upsert({
      where: { id: "wf-01" },
      update: {},
      create: { id: "wf-01", name: "WF-01", courseTitle: "Writing Foundation" },
    });
    await tx.product.upsert({
      where: { kind: "single" },
      update: {},
      create: { priceVnd: 50000, kind: "single", title: "Một lượt chấm lẻ", credits: 1 },
    });
    await tx.product.upsert({
      where: { kind: "course" },
      update: {},
      create: {
        priceVnd: 499000,
        kind: "course",
        title: "Writing Foundation",
        credits: 2,
        durationDays: 28,
        task: "Task 2",
        groupId: group.id,
      },
    });
    const assignments = [
      ["q1-v1", "Xây dựng luận điểm"],
      ["q4-v1", "Phát triển ví dụ"],
      ["q5-v1", "Liên kết ý"],
      ["q3-v1", "Hoàn thiện bài viết"],
    ];
    for (const [index, [questionVersionId, title]] of assignments.entries()) {
      const week = index + 1;
      await tx.assignment.upsert({
        where: { groupId_week: { groupId: group.id, week } },
        update: {},
        create: { groupId: group.id, week, title, questionVersionId },
      });
    }
  });
}
