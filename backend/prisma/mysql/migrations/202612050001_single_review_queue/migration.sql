ALTER TABLE `review_requests` DROP FOREIGN KEY `review_requests_assignedTeacherId_fkey`;
ALTER TABLE `review_requests` MODIFY `assignedTeacherId` VARCHAR(191) NULL;
CREATE INDEX `review_requests_assignedTeacherId_status_task_idx` ON `review_requests`(`assignedTeacherId`, `status`, `task`);
ALTER TABLE `review_requests` ADD CONSTRAINT `review_requests_assignedTeacherId_fkey`
  FOREIGN KEY (`assignedTeacherId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
