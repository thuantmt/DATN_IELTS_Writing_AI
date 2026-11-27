import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";

export type Actor = { id: string; role: string };
export type Tx = Prisma.TransactionClient;
export type Input = Record<string, unknown>;
export function pageWindow(cursor?:string) {
  if (cursor !== undefined) stringField(cursor,"Con trỏ trang",200);
  return { take: 50, skip: cursor ? 1 : 0, cursor: cursor ? { id: cursor } : undefined };
}
export const DAY = 86_400_000;
export const person = { id: true, displayName: true } as const;

export function stringField(value: unknown, label: string, max = 200) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max)
    throw new BadRequestException(`${label} chưa hợp lệ.`);
  return value.trim();
}
export function integer(
  value: unknown,
  min: number,
  max: number,
  label: string,
) {
  if (!Number.isInteger(value) || Number(value) < min || Number(value) > max)
    throw new BadRequestException(
      `${label} phải là số nguyên từ ${min} đến ${max}.`,
    );
  return Number(value);
}
export function optionalText(value: unknown, label: string, max = 200) {
  return value === undefined || value === null || value === ""
    ? null
    : stringField(value, label, max);
}
export function isoDate(value: unknown, label: string) {
  const date = new Date(stringField(value, label, 64));
  if (isNaN(date.getTime()))
    throw new BadRequestException(`${label} chưa hợp lệ.`);
  return date;
}
export function unavailable(): never {
  throw new NotFoundException("Không tìm thấy dữ liệu được phép truy cập.");
}
export function conflict(message: string): never {
  throw new ConflictException(message);
}
export function keyField(key: string | undefined) {
  return stringField(key, "Idempotency-Key", 128);
}
export async function lockOwner(tx: Tx, id: string) {
  // Serializes orders, allowance changes and weekly receipts for the same learner.
  await tx.$queryRaw`SELECT id FROM users WHERE id = ${id} FOR UPDATE`;
}
export async function lockReview(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM review_requests WHERE id = ${id} FOR UPDATE`;
}
export async function canMark(tx: Tx, userId: string, task: string) {
  return !!(await tx.teacherPermission.findFirst({
    where: {
      userId,
      task,
      mark: true,
      user: { active: true, role: "teacher" },
    },
  }));
}
