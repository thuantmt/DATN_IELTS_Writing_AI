import { NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { userFields } from "./session.middleware";

export async function accountProfile(db:PrismaService,id:string) {
  return db.$transaction(async tx=>{
    const user=await tx.user.findUnique({where:{id},select:userFields});
    if (!user) throw new NotFoundException("Không tìm thấy tài khoản.");
    if (user.role==="learner") {
      const now=new Date();
      const [preference,enrollments,credits]=await Promise.all([
        tx.learnerPreference.findUnique({where:{learnerId:id},select:{targetBand:true}}),
        tx.enrollment.findMany({where:{learnerId:id},orderBy:{expiresAt:"desc"},
          select:{id:true,startsAt:true,expiresAt:true,group:{select:{name:true,courseTitle:true}}}}),
        tx.creditGrant.groupBy({by:["kind"],where:{learnerId:id,OR:[{expiresAt:null},{expiresAt:{gt:now}}]},_sum:{remaining:true}}),
      ]);
      const balance=(kind:string)=>credits.find(c=>c.kind===kind)?._sum.remaining??0;
      return {...user,targetBand:preference?.targetBand??7,enrollments,singleCredits:balance("single"),courseCredits:balance("course")};
    }
    if (user.role==="teacher") {
      const [groups,permissions]=await Promise.all([
        tx.courseGroup.findMany({where:{teacherId:id},select:{id:true,name:true,courseTitle:true},orderBy:{name:"asc"}}),
        tx.teacherPermission.findMany({where:{userId:id},select:{task:true,author:true,review:true,mark:true}}),
      ]);
      return {...user,groups,permissions};
    }
    return user;
  });
}
