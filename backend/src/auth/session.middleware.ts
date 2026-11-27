import { ForbiddenException, Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Request,Response,NextFunction } from "express";
import { PrismaService } from "../prisma.service";
import { digest } from "./password";
import type { Role } from "./access";
export const userFields = {id:true,email:true,displayName:true,role:true,active:true} as const;
export const appOrigin = () => new URL(process.env.APP_ORIGIN || "http://localhost:5173").origin;
function acceptsOrigin(origin: string) {
  const configured = new URL(appOrigin());
  if (origin === configured.origin) return true;
  if (configured.hostname === "localhost") configured.hostname = "127.0.0.1";
  else if (configured.hostname === "127.0.0.1") configured.hostname = "localhost";
  else return false;
  return origin === configured.origin;
}
export const cookieSecure = () => appOrigin().startsWith("https:") || process.env.COOKIE_SECURE === "true";
@Injectable()
export class SessionMiddleware implements NestMiddleware {
  constructor(private readonly db: PrismaService) {}
  async use(req: Request,res: Response,next: NextFunction) {
    req.requestId=randomUUID();
    res.setHeader("X-Request-Id",req.requestId);
    res.setHeader("Cache-Control","no-store");
    try {
      const raw = req.headers.cookie?.match(/(?:^|;\s*)wp_session=([a-f0-9]{64})(?:;|$)/)?.[1];
      const session = raw ? await this.db.session.findUnique({where:{tokenHash:digest(raw)},include:{user:{select:userFields}}}) : null;
      const valid = session && session.expiresAt > new Date() && session.user.active;
      if (valid) {
        req.user = {...session.user,role:session.user.role as Role};
        req.sessionId = session.id;
      }
      if (!["GET","HEAD","OPTIONS"].includes(req.method)) {
        const origin = req.get("origin");
        if ((origin && !acceptsOrigin(origin)) || req.get("x-writepath-client") !== "web")
          throw new ForbiddenException("Yêu cầu thiếu xác nhận nguồn hợp lệ.");
        if (valid && digest(req.get("x-csrf-token") || "") !== session.csrfHash)
          throw new ForbiddenException("Phiên xác nhận đã thay đổi. Hãy tải lại trang.");
      }
      next();
    } catch (e) { next(e); }
  }
}

