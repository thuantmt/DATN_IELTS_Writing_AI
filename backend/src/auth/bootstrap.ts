import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { emailOf,hashPassword,newPassword } from "./password";
async function main() {
  const args = process.argv.slice(2);
  const resetPassword = args.length === 1 && args[0] === "--reset-password";
  if (args.length && !resetPassword) throw new Error("Tham số không hợp lệ.");
  const url=new URL(process.env.DATABASE_URL || "");
  if(decodeURIComponent(url.pathname.slice(1))!==(process.env.WRITEPATH_DEV_DB || "writepath_dev")) throw new Error("Hãy chọn đúng database phát triển.");
  const email=emailOf(process.env.WRITEPATH_ADMIN_EMAIL);
  const password=newPassword(process.env.WRITEPATH_ADMIN_PASSWORD,process.env.WRITEPATH_ADMIN_PASSWORD);
  const db=new PrismaClient();
  try {
    const passwordHash=await hashPassword(password);
    await db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM operation_locks WHERE id='admin-bootstrap' FOR UPDATE`;
      if (resetPassword) {
        const admin = await tx.user.findUnique({where: {email}});
        if (admin?.role !== "admin") throw new Error("Không tìm thấy quản trị viên với email này.");
        await tx.user.update({where: {id: admin.id}, data: {passwordHash}});
        await tx.session.deleteMany({where: {userId: admin.id}});
        await tx.passwordReset.deleteMany({where: {userId: admin.id}});
        return;
      }
      if(await tx.user.count({where:{role:"admin"}})) throw new Error("Database đã có quản trị viên.");
      if(await tx.user.findUnique({where:{email}})) throw new Error("Email đã được đăng ký.");
      await tx.user.create({data:{email,displayName:"Quản trị WritePath",role:"admin",passwordHash}});
    });
    console.log(resetPassword ? "Đã đặt lại mật khẩu quản trị viên." : "Đã tạo quản trị viên ban đầu.");
  } finally {await db.$disconnect();}
}
main().catch(e=>{console.error(e instanceof Error && !("code" in e)?e.message:"Lệnh quản trị viên thất bại.");process.exitCode=1;});

