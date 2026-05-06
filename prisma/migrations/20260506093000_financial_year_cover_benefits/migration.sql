-- CreateTable
CREATE TABLE "financial_years" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "financial_years_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "cover_benefits" ADD COLUMN "financial_year_id" TEXT;

-- DropIndex
DROP INDEX "cover_benefits_cover_id_category_key";

-- DropIndex
DROP INDEX "cover_benefits_cover_id_sort_order_idx";

-- CreateIndex
CREATE UNIQUE INDEX "financial_years_slug_key" ON "financial_years"("slug");

-- CreateIndex
CREATE INDEX "financial_years_published_starts_at_idx" ON "financial_years"("published", "starts_at");

-- CreateIndex
CREATE INDEX "cover_benefits_cover_id_financial_year_id_sort_order_idx" ON "cover_benefits"("cover_id", "financial_year_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "cover_benefits_cover_id_financial_year_id_category_key" ON "cover_benefits"("cover_id", "financial_year_id", "category");

-- AddForeignKey
ALTER TABLE "cover_benefits" ADD CONSTRAINT "cover_benefits_financial_year_id_fkey" FOREIGN KEY ("financial_year_id") REFERENCES "financial_years"("id") ON DELETE CASCADE ON UPDATE CASCADE;
