-- CreateTable
CREATE TABLE "page_views" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "country_code" TEXT,
    "visitor_hash" TEXT,
    "session_hash" TEXT,
    "referrer" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "page_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "active_page_views" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "country_code" TEXT,
    "visitor_hash" TEXT,
    "session_hash" TEXT NOT NULL,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "active_page_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "download_clicks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT,
    "href" TEXT NOT NULL,
    "country_code" TEXT,
    "visitor_hash" TEXT,
    "session_hash" TEXT,
    "referrer" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "download_clicks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "page_views_path_created_at_idx" ON "page_views"("path", "created_at");

-- CreateIndex
CREATE INDEX "page_views_country_code_created_at_idx" ON "page_views"("country_code", "created_at");

-- CreateIndex
CREATE INDEX "page_views_created_at_idx" ON "page_views"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "active_page_views_session_hash_key" ON "active_page_views"("session_hash");

-- CreateIndex
CREATE INDEX "active_page_views_path_last_seen_at_idx" ON "active_page_views"("path", "last_seen_at");

-- CreateIndex
CREATE INDEX "active_page_views_country_code_last_seen_at_idx" ON "active_page_views"("country_code", "last_seen_at");

-- CreateIndex
CREATE INDEX "active_page_views_last_seen_at_idx" ON "active_page_views"("last_seen_at");

-- CreateIndex
CREATE INDEX "download_clicks_slug_created_at_idx" ON "download_clicks"("slug", "created_at");

-- CreateIndex
CREATE INDEX "download_clicks_country_code_created_at_idx" ON "download_clicks"("country_code", "created_at");

-- CreateIndex
CREATE INDEX "download_clicks_created_at_idx" ON "download_clicks"("created_at");
