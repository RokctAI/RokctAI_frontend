-- auth_sdk 1.16.0: chats and onboarding live in the shared Sticks engine and
-- answers go to the hub, so no shell keeps a chat history, an onboarding draft
-- or a copy of the tenant API secret any more.
DROP TABLE IF EXISTS "Chat";--> statement-breakpoint
ALTER TABLE "User" DROP COLUMN IF EXISTS "apiKey";--> statement-breakpoint
ALTER TABLE "User" DROP COLUMN IF EXISTS "apiSecret";--> statement-breakpoint
ALTER TABLE "User" DROP COLUMN IF EXISTS "isOnboarded";--> statement-breakpoint
ALTER TABLE "User" DROP COLUMN IF EXISTS "onboardingData";
