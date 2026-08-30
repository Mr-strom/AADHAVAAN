CREATE TABLE `aadhavaan_chat_room_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`memberId` int NOT NULL,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_chat_room_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aadhavaan_chat_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`aadhavaan_chat_room_type` enum('community','group','private','workspace') NOT NULL,
	`name` varchar(160),
	`workspaceId` int,
	`createdByMemberId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aadhavaan_chat_rooms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `aadhavaan_messages` ADD `roomId` int;--> statement-breakpoint
ALTER TABLE `aadhavaan_chat_room_members` ADD CONSTRAINT `aad_room_members_room_fk` FOREIGN KEY (`roomId`) REFERENCES `aadhavaan_chat_rooms`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_chat_room_members` ADD CONSTRAINT `aad_room_members_member_fk` FOREIGN KEY (`memberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_chat_rooms` ADD CONSTRAINT `aad_rooms_workspace_fk` FOREIGN KEY (`workspaceId`) REFERENCES `aadhavaan_workspaces`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_chat_rooms` ADD CONSTRAINT `aad_rooms_creator_fk` FOREIGN KEY (`createdByMemberId`) REFERENCES `aadhavaan_members`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aadhavaan_messages` ADD CONSTRAINT `aad_messages_room_fk` FOREIGN KEY (`roomId`) REFERENCES `aadhavaan_chat_rooms`(`id`) ON DELETE cascade ON UPDATE no action;
