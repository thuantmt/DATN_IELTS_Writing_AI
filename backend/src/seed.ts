import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { seedWriting } from "./writing/seed";
import { seedCommerce } from "./commerce/catalog";
import { seedTaxonomy } from "./ai/settings.controller";
async function main(){
  const name=new URL(process.env.DATABASE_URL || "").pathname.slice(1);
  if(name!==(process.env.WRITEPATH_DEV_DB || "writepath_dev") && name!=="writepath_test") throw new Error("Database không thuộc cấu hình phát triển/test.");
  const db=new PrismaClient();
  try {await seedWriting(db);await seedTaxonomy(db);await seedCommerce(db);console.log("Đã chuẩn bị kho đề và sản phẩm.");}finally{await db.$disconnect();}
}
main().catch(()=>{console.error("Không chuẩn bị được dữ liệu ban đầu. Kiểm tra cấu hình và migration.");process.exitCode=1;});

