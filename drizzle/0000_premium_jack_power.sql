CREATE TABLE `inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`received_at` integer NOT NULL,
	`name` text NOT NULL,
	`company` text,
	`email` text NOT NULL,
	`country` text,
	`project` text NOT NULL,
	`description` text NOT NULL,
	`budget` text,
	`launch` text,
	`reference_links` text,
	`language` text NOT NULL
);
