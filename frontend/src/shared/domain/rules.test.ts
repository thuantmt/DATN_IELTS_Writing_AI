import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "./seed.ts";
import {
  completeOrder,
  requestReview,
  cancelReview,
  canOpenQuestion,
} from "./rules.ts";
test("Đơn thất bại không cấp lượt hoặc nhóm", () => {
  const s = seed();
  s.orders = [
    {
      id: "o1",
      product: "course",
      status: "pending",
      createdAt: new Date().toISOString(),
    },
  ];
  const n = completeOrder(s, "o1", false);
  assert.equal(n.enrollment, undefined);
  assert.equal(n.singleCredits, s.singleCredits);
});
test("Lặp thành công một đơn chỉ cấp một lần", () => {
  const s = seed();
  s.orders = [
    {
      id: "o1",
      product: "single",
      status: "pending",
      createdAt: new Date().toISOString(),
    },
  ];
  const n = completeOrder(s, "o1", true);
  assert.equal(completeOrder(n, "o1", true).singleCredits, 2);
  assert.equal(n.enrollment, undefined);
  assert.equal(canOpenQuestion(n, "q4"), false);
});
test("Đơn khóa mở nhóm, đề riêng và đúng lượt khóa", () => {
  const s = seed();
  s.orders = [
    {
      id: "o1",
      product: "course",
      status: "pending",
      createdAt: new Date().toISOString(),
    },
  ];
  const n = completeOrder(s, "o1", true);
  assert.equal(n.enrollment?.credits, 2);
  assert.equal(canOpenQuestion(n, "q4"), true);
  assert.equal(n.singleCredits, 1);
});
test("Gửi lặp một phiên bản không trừ lượt hai lần", () => {
  const s = seed();
  const n = requestReview(s, "v-demo", "single");
  const twice = requestReview(n, "v-demo", "single");
  assert.equal(twice.reviews.length, 1);
  assert.equal(twice.singleCredits, 0);
});
test("Hết lượt không tạo yêu cầu", () => {
  const s = seed();
  s.singleCredits = 0;
  assert.throws(() => requestReview(s, "v-demo", "single"));
  assert.equal(s.reviews.length, 0);
});
test("Khóa hết hạn không nhận yêu cầu mới bằng lượt khóa", () => {
  const s = seed();
  s.enrollment = { credits: 2, expiresAt: "2020-01-01" };
  assert.throws(() => requestReview(s, "v-demo", "course"));
  assert.equal(canOpenQuestion(s, "q4"), false);
});
test("Lượt khóa Task 2 không dùng cho Task 1", () => {
  const s = seed();
  s.enrollment = { credits: 2, expiresAt: "2099-01-01" };
  s.versions[0].questionId = "q2";
  assert.throws(() => requestReview(s, "v-demo", "course"));
});
test("Hủy lặp chỉ hoàn một lượt; giữ lý do", () => {
  const n = requestReview(seed(), "v-demo", "single");
  const c = cancelReview(n, n.reviews[0].id, "Không có người chấm");
  assert.equal(c.singleCredits, 1);
  assert.equal(cancelReview(c, c.reviews[0].id, "Lặp").singleCredits, 1);
  assert.equal(c.reviews[0].reason, "Không có người chấm");
});
test("Không hủy và hoàn lượt bài đã trả", () => {
  const n = requestReview(seed(), "v-demo", "single");
  n.reviews[0].status = "returned";
  assert.throws(() => cancelReview(n, n.reviews[0].id, "Hủy"));
});
test("Hết khóa không xóa bài chấm đã được tiếp nhận", () => {
  const s = seed();
  s.enrollment = { credits: 2, expiresAt: "2099-01-01" };
  const n = requestReview(s, "v-demo", "course");
  n.enrollment!.expiresAt = "2020-01-01";
  assert.equal(n.reviews[0].status, "waiting");
  assert.equal(n.reviews[0].versionId, "v-demo");
});
