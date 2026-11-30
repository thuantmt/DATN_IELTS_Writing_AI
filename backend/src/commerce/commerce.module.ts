import { NotificationsController } from "./notifications.controller";
import { Module } from "@nestjs/common";
import { GroupsController } from "./groups.controller";
import { OperationsController } from "./operations.controller";
import { OrdersController } from "./orders.controller";
import { ReviewsController } from "./reviews.controller";
import { SupportController } from "./support.controller";

@Module({
  controllers: [
    NotificationsController,
    OrdersController,
    ReviewsController,
    GroupsController,
    OperationsController,
    SupportController,
  ],
})
export class CommerceModule {}
