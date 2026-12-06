import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../shared/api/client";
import type { GradingLength } from "../../shared/components/GradingWordCount";
export type Person = { id: string; displayName: string };
export type PaymentMethod = { id: string; label: string };
export type Product = {
  priceVnd: number;
  groupId: string | null;
  id: string;
  kind: "course" | "single";
  title: string;
  credits: number;
  durationDays: number | null;
  task: string | null;
  group: {
    name: string;
    teacher: Person | null;
    _count: { assignments: number };
  } | null;
};
export const formatPrice = (amount: number) => amount.toLocaleString("vi-VN") + " ₫";
export type Order = {
  contactName: string | null;
  contactEmail: string | null;
  amountVnd: number | null;
  paymentMethod: PaymentMethod | null;
  id: string;
  title: string;
  kind: string;
  status: "pending" | "confirmed" | "rejected";
  createdAt: string;
  learner: Person;
  handledBy: Person | null;
  reason: string | null;
  reference: string | null;
  handledAt: string | null;
  credits: number;
  durationDays: number | null;
};
export type Credit = {
  id: string;
  kind: string;
  task: string | null;
  remaining: number;
  expiresAt: string | null;
};
export type GroupInfo = {
  id: string;
  name: string;
  courseTitle: string;
  teacher: Person | null;
};
export type Enrollment = {
  id: string;
  groupId: string;
  expiresAt: string;
  startsAt: string;
  group: GroupInfo;
};
export type Version = {
  id: string;
  essayId: string;
  versionNo: number;
  questionId: string;
  questionVersionId: string;
  title: string;
  task: string;
  mode: string;
  length: GradingLength;
};
export type Review = {
  id: string;
  essayVersionId: string;
  assignedTeacherId: string | null;
  task: string;
  status: "waiting" | "marking" | "returned" | "cancelled";
  assignedTeacher: Person | null;
  learner: Person;
  creditGrant: { kind: string };
  dueAt: string;
  reason: string | null;
  essayVersion: {
    versionNo: number;
    text?: string;
    essay: { questionVersion: { title: string; prompt?: string } };
  };
  evaluation?: {
    scores: number[];
    evidence: string;
    note: string;
    suggestion: string;
  } | null;
};
export type Marker = { task: string; user: Person };
export function useResource<T>(loader: () => Promise<T>, deps: string[] = []) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [revision, bump] = useState(0);
  const load = useRef(loader);
  load.current = loader;
  const resourceKey = JSON.stringify(deps);
  useEffect(() => {
    let active = true;
    setData(undefined);
    setError("");
    load.current().then(
      (value) => {
        if (active) setData(value);
      },
      (err) => {
        if (active) setError(message(err));
      },
    );
    return () => {
      active = false;
    };
  }, [resourceKey, revision]);
  return { data, error, reload: useCallback(() => bump((i) => i + 1), []) };
}
function message(e: unknown) {
  return e instanceof Error ? e.message : "Không kết nối được với máy chủ.";
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const ongoing = useRef(false);
  async function run(
    fn: () => Promise<unknown>,
    success?: () => void,
    feedback = "",
  ) {
    if (ongoing.current) return;
    ongoing.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
      success?.();
      setNotice(feedback);
    } catch (e) {
      setError(message(e));
    } finally {
      ongoing.current = false;
      setBusy(false);
    }
  }
  return { run, busy, error, notice };
}
export function State({
  resource,
}: {
  resource: { error: string; reload: () => void };
}) {
  return (
    <div className="notice" role="status">
      {resource.error || "Đang tải…"}{" "}
      {resource.error && (
        <button className="text-link" onClick={resource.reload}>
          Thử lại
        </button>
      )}
    </div>
  );
}
export function Result({
  action,
}: {
  action: { error: string; notice: string };
}) {
  return (
    <>
      {action.error && (
        <p className="notice danger" role="alert">
          {action.error}
        </p>
      )}
      {action.notice && (
        <p className="notice" role="status">
          {action.notice}
        </p>
      )}
    </>
  );
}
export function post<T>(path: string, body: unknown = {}, key?: string) {
  return api<T>(path, {
    method: "POST",
    body,
    headers: key ? { "Idempotency-Key": key } : {},
  });
}
export async function loadRows<T extends { id: string }>(path: string) {
  const rows: T[] = [];
  let cursor = "";
  for (;;) {
    const query = cursor ? "?cursor=" + encodeURIComponent(cursor) : "";
    const page = await api<T[]>(path + query);
    rows.push(...page);
    if (page.length < 50) return rows;
    cursor = page[page.length - 1].id;
  }
}
export const orderStatus = {
  pending: "Chờ đối soát",
  confirmed: "Đã xác nhận",
  rejected: "Đã từ chối",
};
export const reviewStatus = {
  waiting: "Chờ chấm",
  marking: "Đang chấm",
  returned: "Đã trả bài",
  cancelled: "Đã hủy · Đã hoàn lượt",
};
export const creditName = (kind: string) =>
  kind === "single" ? "Lượt lẻ" : "Lượt khóa";
export const dateTime = (s: string) => new Date(s).toLocaleString("vi-VN");
export const effective = (c: Credit) =>
  !c.expiresAt || Date.parse(c.expiresAt) > Date.now();
