CREATE TABLE `client_profiles` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `stage` text NOT NULL,
  `profile_json` text NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `client_profiles_updated_idx` ON `client_profiles` (`updated_at`);
