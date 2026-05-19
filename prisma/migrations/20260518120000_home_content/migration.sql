CREATE TABLE "home_contents" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "director_title" TEXT,
    "director_remark" TEXT,
    "director_name" TEXT,
    "director_role" TEXT,
    "director_image_url" TEXT,
    "departments" JSONB NOT NULL DEFAULT '[]',
    "faqs" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_contents_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "home_contents_key_key" ON "home_contents"("key");
