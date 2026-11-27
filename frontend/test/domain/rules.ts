import type { AppState, Order, Review } from "./types.ts";
export function activeCourse(s: AppState, now = Date.now()) {
  return !!s.enrollment && new Date(s.enrollment.expiresAt).getTime() > now;
}
export function canOpenQuestion(s: AppState, id: string) {
  const q = s.questions.find((q) => q.id === id);
  return !!q && q.status === "published" && (!q.premium || activeCourse(s));
}
export function completeOrder(
  s: AppState,
  id: string,
  success: boolean,
): AppState {
  const o = s.orders.find((o) => o.id === id);
  if (!o || o.status !== "pending") return s;
  if (o.product === "course" && activeCourse(s) && success)
    throw Error("Bạn đã có khóa đang hoạt động.");
  const next = {
    ...s,
    orders: s.orders.map((x) =>
      x.id === id
        ? { ...x, status: (success ? "success" : "failed") as Order["status"] }
        : x,
    ),
  };
  if (!success) return next;
  if (o.product === "single")
    return { ...next, singleCredits: s.singleCredits + 1 };
  return {
    ...next,
    assignments: s.assignments.map((a, i) => ({
      ...a,
      dueAt: new Date(Date.now() + (i + 1) * 7 * 86400000).toISOString(),
      versionId: undefined,
    })),
    enrollment: {
      credits: s.config.courseCredits,
      expiresAt: new Date(
        Date.now() + s.config.courseDays * 86400000,
      ).toISOString(),
    },
  };
}
export function requestReview(
  s: AppState,
  versionId: string,
  source: Review["source"],
): AppState {
  if (
    s.reviews.some((r) => r.versionId === versionId && r.status !== "cancelled")
  )
    return s;
  const v = s.versions.find((v) => v.id === versionId);
  if (!v) throw Error("Không tìm thấy phiên bản bài viết.");
  const task = s.questions.find((q) => q.id === v.questionId)?.task;
  if (source === "single" && s.singleCredits < 1)
    throw Error("Bạn chưa có lượt chấm lẻ.");
  if (
    source === "course" &&
    (!activeCourse(s) ||
      !s.enrollment ||
      s.enrollment.credits < 1 ||
      task !== "Task 2")
  )
    throw Error("Lượt khóa chỉ dùng cho Task 2 khi khóa còn hạn và còn lượt.");
  const review: Review = {
    id: "rv-" + crypto.randomUUID(),
    versionId,
    source,
    status: "waiting",
    teacher: "teacher-a",
    dueAt: new Date(Date.now() + 48 * 3600000).toISOString(),
  };
  return {
    ...s,
    reviews: [review, ...s.reviews],
    singleCredits: s.singleCredits - (source === "single" ? 1 : 0),
    enrollment: s.enrollment
      ? {
          ...s.enrollment,
          credits: s.enrollment.credits - (source === "course" ? 1 : 0),
        }
      : undefined,
  };
}
export function cancelReview(
  s: AppState,
  id: string,
  reason: string,
): AppState {
  const r = s.reviews.find((r) => r.id === id);
  if (!r || r.status === "cancelled") return s;
  if (r.status === "returned") throw Error("Không thể hủy bài đã trả.");
  if (!reason.trim()) throw Error("Cần ghi lý do hủy.");
  return {
    ...s,
    reviews: s.reviews.map((x) =>
      x.id === id ? ({ ...x, status: "cancelled", reason } as Review) : x,
    ),
    singleCredits: s.singleCredits + (r.source === "single" ? 1 : 0),
    enrollment:
      s.enrollment && r.source === "course"
        ? { ...s.enrollment, credits: s.enrollment.credits + 1 }
        : s.enrollment,
  };
}
