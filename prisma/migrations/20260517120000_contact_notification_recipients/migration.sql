CREATE TABLE "contact_notification_recipients" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_notification_recipients_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "contact_notification_recipients_email_key" ON "contact_notification_recipients"("email");
