import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_FILTER,APP_GUARD,APP_INTERCEPTOR } from "@nestjs/core";
import { DatabaseModule } from "./prisma.service";
import { AuthModule } from "./auth/auth.module";
import { AccessGuard } from "./auth/access";
import { SessionMiddleware } from "./auth/session.middleware";
import { Envelope, ErrorFilter } from "./http";
import { WritingModule } from "./writing/writing.module";
import { CommerceModule } from "./commerce/commerce.module";
import { AiModule } from "./ai/ai.module";
@Module({imports:[DatabaseModule,AuthModule,WritingModule,CommerceModule,AiModule],providers:[
  {provide:APP_GUARD,useClass:AccessGuard},{provide:APP_FILTER,useClass:ErrorFilter},{provide:APP_INTERCEPTOR,useClass:Envelope}
]})
export class AppModule implements NestModule {configure(consumer:MiddlewareConsumer){consumer.apply(SessionMiddleware).forRoutes("*splat");}}

