import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AdminUsersController } from "./admin.controller";
@Module({controllers:[AuthController,AdminUsersController]})
export class AuthModule {}

