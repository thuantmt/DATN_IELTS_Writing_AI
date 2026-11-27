import { ArgumentsHost, CallHandler, Catch, ExceptionFilter, ExecutionContext, HttpException, Injectable, NestInterceptor } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { map } from "rxjs";
const codes:Record<number,string>={400:"INVALID_INPUT",401:"UNAUTHENTICATED",403:"FORBIDDEN",404:"NOT_FOUND",409:"CONFLICT",413:"PAYLOAD_TOO_LARGE",422:"UNPROCESSABLE",429:"RATE_LIMIT",503:"UNAVAILABLE"};
@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(e:unknown,host:ArgumentsHost) {
    const req=host.switchToHttp().getRequest<Request>(),res=host.switchToHttp().getResponse<Response>();
    if(res.headersSent) return;
    const known=e instanceof HttpException;
    const orm=e instanceof Prisma.PrismaClientKnownRequestError?e.code:"";
    const status=known?e.getStatus():orm==="P2025"?404:["P2002","P2034"].includes(orm)?409:500;
    const value=known?e.getResponse():null;
    const info=typeof value==="object"&&value?value as Record<string,unknown>:{};
    const message=info.message || (typeof value==="string"?value:status===404?"Không tìm thấy dữ liệu.":status===409?"Dữ liệu đã thay đổi. Vui lòng tải lại.":"Máy chủ chưa xử lý được yêu cầu.");
    const requestId=req.requestId || randomUUID();
    if(status>=500 && !known) console.error("Request failed",requestId,orm || (e instanceof Error?e.name:"unknown"));
    res.status(status).json({error:{code:info.code||codes[status]||"INTERNAL_ERROR",message,fields:info.fields},requestId});
  }
}
@Injectable()
export class Envelope implements NestInterceptor {
  intercept(ctx:ExecutionContext,next:CallHandler){
    const req=ctx.switchToHttp().getRequest<Request>();
    if(req.path.endsWith("/events")) return next.handle();
    return next.handle().pipe(map(data=>({data,requestId:req.requestId})));
  }
}

