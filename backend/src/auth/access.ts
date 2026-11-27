import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
export type Role = "learner" | "teacher" | "admin";
export interface Principal { id: string; email: string; displayName: string; role: Role; active: boolean }
declare global { namespace Express { interface Request { user?: Principal; sessionId?: string; requestId: string } } }
const rolesKey = "writepath:roles";
export const Roles = (...roles: Role[]) => SetMetadata(rolesKey, roles);
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Request>().user);
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<Role[]>(rolesKey, [context.getHandler(), context.getClass()]);
    if (!roles) return true;
    const actor = context.switchToHttp().getRequest<Request>().user;
    if (!actor) throw new UnauthorizedException("Vui lòng đăng nhập.");
    if (roles.length && !roles.includes(actor.role)) throw new ForbiddenException("Tài khoản không có quyền thực hiện thao tác này.");
    return true;
  }
}

