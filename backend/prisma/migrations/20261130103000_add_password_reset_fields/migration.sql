ALTER TABLE `users`
  ADD COLUMN `password_reset_required` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `password_reset_expires_at` DATETIME(3) NULL;
