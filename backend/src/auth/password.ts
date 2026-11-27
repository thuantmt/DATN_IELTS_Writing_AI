import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { BadRequestException } from "@nestjs/common";
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export function displayNameOf(value: unknown) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 100)
    throw new BadRequestException("Tên hiển thị cần từ 1 đến 100 ký tự.");
  return value.trim();
}
export function emailOf(value: unknown) {
  if (typeof value !== "string" || value.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) throw new BadRequestException({message:"Email không hợp lệ.",fields:{email:"Kiểm tra lại địa chỉ email."}});
  return value.trim().toLowerCase();
}
export function newPassword(value: unknown, confirm: unknown): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 128 || value !== confirm) throw new BadRequestException({message:"Mật khẩu cần 8–128 ký tự và hai lần nhập phải khớp.",fields:{password:"Kiểm tra độ dài và xác nhận mật khẩu."}});
  return value;
}
function derive(value: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(value, salt, 64, {N: 32768,r:8,p:1,maxmem:64*1024*1024}, (error,key) => error ? reject(error) : resolve(key)));
}
export async function hashPassword(value: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + "." + (await derive(value,salt)).toString("hex");
}
export async function verifyPassword(value: string, encoded?: string) {
  const [salt, key] = (encoded || ("0".repeat(32)+"."+"0".repeat(128))).split(".");
  const calculated = await derive(value,salt);
  return !!encoded && timingSafeEqual(Buffer.from(key,"hex"),calculated);
}

