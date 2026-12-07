import { BadRequestException, Body, ConflictException, Controller, Get, HttpCode, HttpException, Post, Req, Res, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import nodemailer from "nodemailer";
import { PrismaService } from "../prisma.service";
import { CurrentUser, Principal, Roles } from "./access";
import { accountProfile } from "./account-profile";
import { appOrigin,cookieSecure,userFields } from "./session.middleware";
import { digest,displayNameOf,emailOf,hashPassword,newPassword,secret,verifyPassword } from "./password";

function clearSessionCookies(res: Response) {
  const options = { path: "/", secure: cookieSecure(), sameSite: "lax" as const };
  res.clearCookie("wp_session", { ...options, httpOnly: true });
  res.clearCookie("wp_csrf", options);
}

async function replacePassword(tx: Prisma.TransactionClient, userId: string, passwordHash: string) {
  await tx.user.update({ where: { id: userId }, data: { passwordHash } });
  await tx.session.deleteMany({ where: { userId } });
  await tx.passwordReset.deleteMany({ where: { userId } });
}

@Controller()
export class AuthController {
  constructor(private readonly db: PrismaService) {}
  private attempts = new Map<string,{count:number,until:number}>();
  private limit(key:string) {
    const now=Date.now();
    if (this.attempts.size > 2000) for (const [k,v] of this.attempts) if (v.until<=now) this.attempts.delete(k);
    const bucket=this.attempts.get(key);
    if (!bucket || bucket.until <= now) this.attempts.set(key,{count:1,until:now+60000});
    else if (++bucket.count > 25) throw new HttpException("Quá nhiều yêu cầu. Thử lại sau một phút.",429);
  }
  @Post("auth/register")
  async register(@Body() body:any,@Req() req:Request) {
    this.limit("register:"+req.ip);
    const email=emailOf(body?.email), name=displayNameOf(body?.displayName);
    const password = newPassword(body.password,body.confirmPassword);
    try { return await this.db.user.create({data:{email,displayName:name,passwordHash:await hashPassword(password),role:"learner"},select:userFields}); }
    catch (e) { if(e instanceof Prisma.PrismaClientKnownRequestError && e.code==="P2002") throw new ConflictException("Không thể đăng ký bằng email này."); throw e; }
  }
  @HttpCode(200) @Post("auth/login")
  async login(@Body() body:any,@Req() req:Request,@Res({passthrough:true}) res:Response) {
    this.limit("login:"+req.ip);
    const email=emailOf(body?.email),password=body?.password;
    const invalid=()=>new UnauthorizedException("Email hoặc mật khẩu không đúng.");
    if(typeof password!=="string" || password.length>128) throw invalid();
    const user=await this.db.user.findUnique({where:{email}});
    if (!await verifyPassword(password,user?.passwordHash) || !user?.active) throw invalid();
    const token=secret(),csrf=secret(),maxAge=7*24*3600000;
    await this.db.$transaction(async tx=>{
      // Serialize issuance against a concurrent lock or password change.
      await tx.$queryRaw`SELECT id FROM users WHERE id=${user.id} FOR UPDATE`;
      const current=await tx.user.findUnique({where:{id:user.id}});
      if (!current?.active || current.email!==email || current.passwordHash!==user.passwordHash) throw invalid();
      if(req.sessionId) await tx.session.deleteMany({where:{id:req.sessionId}});
      await tx.session.create({data:{userId:user.id,tokenHash:digest(token),csrfHash:digest(csrf),expiresAt:new Date(Date.now()+maxAge)}});
    });
    const opts={sameSite:"lax" as const,secure:cookieSecure(),path:"/",maxAge};
    res.cookie("wp_session",token,{...opts,httpOnly:true});
    res.cookie("wp_csrf",csrf,opts);
    return {id:user.id};
  }
  @Roles() @Get("me") me(@CurrentUser() user:Principal) {return user;}
  @Roles() @Get("me/profile") profile(@CurrentUser() user:Principal) {
    return accountProfile(this.db,user.id);
  }
  @Roles() @HttpCode(200) @Post("me/password")
  async changePassword(
    @CurrentUser() actor: Principal,
    @Body() body: { currentPassword?: unknown; password?: unknown; confirmPassword?: unknown },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const expired = () => new UnauthorizedException("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    if (!req.sessionId) throw expired();
    const sessionId = req.sessionId;
    this.limit("password-change:" + actor.id);

    const currentPassword = body?.currentPassword;
    if (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > 128) {
      throw new BadRequestException({
        message: "Kiểm tra mật khẩu hiện tại.",
        fields: { currentPassword: "Hãy nhập mật khẩu hiện tại, tối đa 128 ký tự." },
      });
    }
    if (typeof body.confirmPassword !== "string" || body.password !== body.confirmPassword) {
      throw new BadRequestException({
        message: "Xác nhận mật khẩu mới chưa khớp.",
        fields: { confirmPassword: "Nhập lại đúng mật khẩu mới." },
      });
    }
    const password = newPassword(body.password, body.confirmPassword);
    const where = { id: actor.id };
    const select = { active: true, passwordHash: true };
    const before = await this.db.user.findUnique({ where, select });
    if (!before?.active) throw expired();
    const verified = await verifyPassword(currentPassword, before.passwordHash);
    const passwordHash = verified && password !== currentPassword ? await hashPassword(password) : null;

    await this.db.$transaction(async tx => {
      // Recheck the password and possession of the session after taking the login/reset lock.
      await tx.$queryRaw`SELECT id FROM users WHERE id=${actor.id} FOR UPDATE`;
      const current = await tx.user.findUnique({ where, select });
      const session = await tx.session.findFirst({
        where: { id: sessionId, userId: actor.id, expiresAt: { gt: new Date() } },
        select: { id: true },
      });
      if (!session || !current?.active || current.passwordHash !== before.passwordHash) throw expired();
      if (!verified) {
        throw new BadRequestException({
          message: "Mật khẩu hiện tại không đúng.",
          fields: { currentPassword: "Mật khẩu hiện tại không đúng." },
        });
      }
      if (passwordHash === null) {
        throw new BadRequestException({
          message: "Mật khẩu mới phải khác mật khẩu hiện tại.",
          fields: { password: "Hãy chọn một mật khẩu khác." },
        });
      }
      await replacePassword(tx, actor.id, passwordHash);
    });

    clearSessionCookies(res);
    return { updated: true };
  }
  @Roles() @HttpCode(200) @Post("auth/logout")
  async logout(@Req() req:Request,@Res({passthrough:true}) res:Response) {
    await this.db.session.deleteMany({where:{id:req.sessionId!}});
    clearSessionCookies(res);
    return {revoked:true};
  }
  @HttpCode(200) @Post("auth/password-reset")
  async forgot(@Body() body:any,@Req() req:Request) {
    this.limit("reset:"+req.ip);
    const email=emailOf(body?.email);
    const host=process.env.SMTP_HOST,from=process.env.SMTP_FROM;
    if (!host || !from) throw new ServiceUnavailableException("Chưa cấu hình dịch vụ gửi email khôi phục.");
    const transport=nodemailer.createTransport({host,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==="true",auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined,connectionTimeout:8000,socketTimeout:10000});
    try {await transport.verify();}catch{throw new ServiceUnavailableException("Dịch vụ email tạm thời chưa khả dụng.");}
    const user=await this.db.user.findUnique({where:{email}});
    if (user?.active) {
      const token=secret(),tokenHash=digest(token);
      const issued = await this.db.$transaction(async tx=>{
        await tx.$queryRaw`SELECT id FROM users WHERE id=${user.id} FOR UPDATE`;
        const current=await tx.user.findFirst({where:{id:user.id,email,active:true}});
        if(!current) return false;
        await tx.passwordReset.create({data:{tokenHash,userId:user.id,expiresAt:new Date(Date.now()+15*60000)}});
        return true;
      });
      try {if (issued) await transport.sendMail({from,to:email,subject:"Khôi phục mật khẩu WritePath",text:"Đường dẫn đổi mật khẩu có hiệu lực 15 phút:\n"+(process.env.APP_ORIGIN || appOrigin()).replace(/\/$/,"")+"/reset-password?token="+token});}
      catch {await this.db.passwordReset.deleteMany({where:{tokenHash}});throw new ServiceUnavailableException("Dịch vụ email chưa gửi được thư.");}
    }
    return {message:"Nếu email phù hợp, bạn sẽ nhận được hướng dẫn khôi phục."};
  }
  @HttpCode(200) @Post("auth/password-reset/confirm")
  async reset(@Body() body:any,@Req() req:Request) {
    this.limit("confirm:"+req.ip);
    if(typeof body?.token!=="string" || !/^[a-f0-9]{64}$/.test(body.token)) throw new BadRequestException("Liên kết không hợp lệ.");
    const tokenHash=digest(body.token),hash=await hashPassword(newPassword(body.password,body.confirmPassword));
    await this.db.$transaction(async tx=>{
      const record=await tx.passwordReset.findUnique({where:{tokenHash}});
      if(!record) throw new BadRequestException("Liên kết đã hết hạn hoặc đã sử dụng.");
      await tx.$queryRaw`SELECT id FROM users WHERE id=${record.userId} FOR UPDATE`;
      const used=await tx.passwordReset.deleteMany({where:{tokenHash,expiresAt:{gt:new Date()},user:{active:true}}});
      if(!used.count) throw new BadRequestException("Liên kết đã hết hạn hoặc đã sử dụng.");
      await replacePassword(tx, record.userId, hash);
    });
    return {updated:true};
  }
}

