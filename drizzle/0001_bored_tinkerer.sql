CREATE TABLE `aadhavaan_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platformUserId` int,
	`username` varchar(64) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`displayName` varchar(100) NOT NULL,
	`email` varchar(320),
	`githubUrl` varchar(500),
	`linkedinUrl` varchar(500),
	`aadhavaan_member_role` enum('member','leader') NOT NULL DEFAULT 'member',
	`aadhavaan_member_status` enum('active','disabled') NOT NULL DEFAULT 'active',
	`aadhavaan_location_status` enum('home','college','unknown') NOT NULL DEFAULT 'unknown',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aadhavaan_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `aadhavaan_members_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_message_pins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`messageId` int NOT NULL,
	`workspaceId` int NOT NULL,
	`aadhavaan_pin_duration` enum('ten_minutes','twenty_four_hours','two_days') NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdByMemberId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_message_pins_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`aadhavaan_message_scope` enum('community','group','private','workspace') NOT NULL,
	`workspaceId` int,
	`authorMemberId` int NOT NULL,
	`parentMessageId` int,
	`body` text NOT NULL,
	`codeLanguage` varchar(30),
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aadhavaan_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_panda_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerMemberId` int NOT NULL,
	`workspaceId` int,
	`storageKey` varchar(500) NOT NULL,
	`storageUrl` varchar(1000) NOT NULL,
	`durationSeconds` int NOT NULL,
	`language` varchar(12) NOT NULL,
	`transcript` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_panda_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_password_reset_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`memberId` int NOT NULL,
	`aadhavaan_reset_status` enum('requested','fulfilled','cancelled') NOT NULL DEFAULT 'requested',
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`fulfilledAt` timestamp,
	CONSTRAINT `aadhavaan_password_reset_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`details` text,
	`aadhavaan_task_status` enum('todo','in_progress','review','done') NOT NULL DEFAULT 'todo',
	`assigneeMemberId` int,
	`dueAt` timestamp,
	`createdByMemberId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aadhavaan_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_workspace_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`uploadedByMemberId` int NOT NULL,
	`aadhavaan_file_kind` enum('markdown','project_file','code','panda_clip') NOT NULL DEFAULT 'project_file',
	`filename` varchar(255) NOT NULL,
	`storageKey` varchar(500) NOT NULL,
	`storageUrl` varchar(1000) NOT NULL,
	`mimeType` varchar(128) NOT NULL,
	`sizeBytes` int NOT NULL,
	`retainedUntilProjectDeletion` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_workspace_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_workspace_memberships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workspaceId` int NOT NULL,
	`memberId` int NOT NULL,
	`canManageMembers` boolean NOT NULL DEFAULT false,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_workspace_memberships_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_workspaces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`description` text,
	`aadhavaan_workspace_status` enum('planning','active','archived') NOT NULL DEFAULT 'planning',
	`ownerMemberId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aadhavaan_workspaces_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `aadhavaan_members` ADD CONSTRAINT `aad_members_user_fk` FOREIGN KEY (`platformUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_message_pins` ADD CONSTRAINT `aad_pins_message_fk` FOREIGN KEY (`messageId`) REFERENCES `aadhavaan_messages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_message_pins` ADD CONSTRAINT `aad_pins_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_message_pins` ADD CONSTRAINT `aad_pins_creator_fk` FOREIGN KEY (`createdByMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_messages` ADD CONSTRAINT `aad_messages_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_messages` ADD CONSTRAINT `aad_messages_author_fk` FOREIGN KEY (`authorMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_panda_notes` ADD CONSTRAINT `aad_panda_owner_fk` FOREIGN KEY (`ownerMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_panda_notes` ADD CONSTRAINT `aad_panda_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_password_reset_requests` ADD CONSTRAINT `aad_reset_member_fk` FOREIGN KEY (`memberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_tasks` ADD CONSTRAINT `aad_tasks_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_tasks` ADD CONSTRAINT `aad_tasks_assignee_fk` FOREIGN KEY (`assigneeMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_tasks` ADD CONSTRAINT `aad_tasks_creator_fk` FOREIGN KEY (`createdByMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_workspace_files` ADD CONSTRAINT `aad_files_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_workspace_files` ADD CONSTRAINT `aad_files_uploader_fk` FOREIGN KEY (`uploadedByMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_workspace_memberships` ADD CONSTRAINT `aad_memberships_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_workspace_memberships` ADD CONSTRAINT `aad_memberships_member_fk` FOREIGN KEY (`memberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_workspaces` ADD CONSTRAINT `aad_workspaces_owner_fk` FOREIGN KEY (`ownerMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;
