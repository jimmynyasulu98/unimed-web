CREATE TYPE "ContactSubmissionStatus" AS ENUM ('NEW', 'REVIEWED', 'ARCHIVED', 'SPAM');

CREATE TABLE "contact_submissions" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "ContactSubmissionStatus" NOT NULL DEFAULT 'NEW',
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_submissions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "contact_submissions_status_created_at_idx" ON "contact_submissions"("status", "created_at");
CREATE INDEX "contact_submissions_email_idx" ON "contact_submissions"("email");
