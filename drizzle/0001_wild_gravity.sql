CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`resumeId` int NOT NULL,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`currentPass` int NOT NULL DEFAULT 0,
	`overallScore` int,
	`isPremium` boolean NOT NULL DEFAULT false,
	`paymentId` varchar(255),
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`errorMessage` text,
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cisStates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`analysisId` int NOT NULL,
	`pass1Skills` json,
	`pass1RawOutput` text,
	`pass2Experience` json,
	`pass2RawOutput` text,
	`pass3AiReadiness` json,
	`pass3RawOutput` text,
	`pass4Gaps` json,
	`pass4RawOutput` text,
	`pass5Trends` json,
	`pass5RawOutput` text,
	`pass6Recommendations` json,
	`pass6RawOutput` text,
	`pass7Synthesis` json,
	`pass7RawOutput` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cisStates_id` PRIMARY KEY(`id`),
	CONSTRAINT `cisStates_analysisId_unique` UNIQUE(`analysisId`)
);
--> statement-breakpoint
CREATE TABLE `prompts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`passNumber` int NOT NULL,
	`passName` varchar(255) NOT NULL,
	`version` int NOT NULL,
	`status` enum('draft','staging','production') NOT NULL DEFAULT 'draft',
	`systemPrompt` text NOT NULL,
	`userPromptTemplate` text NOT NULL,
	`description` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`promotedAt` timestamp,
	CONSTRAINT `prompts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`filename` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`fileSize` bigint NOT NULL,
	`extractedText` text,
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resumes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `xanoConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`apiBaseUrl` varchar(512) NOT NULL,
	`apiKey` varchar(512) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `xanoConfigs_id` PRIMARY KEY(`id`)
);
