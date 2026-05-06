-- AlterTable
ALTER TABLE "covers" ADD COLUMN     "annual_limit" TEXT,
ADD COLUMN     "eligibility_details" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "eligibility_summary" TEXT,
ADD COLUMN     "hospital_cover" TEXT,
ADD COLUMN     "note_items" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "note_title" TEXT,
ADD COLUMN     "schedule_pdf_url" TEXT,
ADD COLUMN     "waiting_period" TEXT,
ADD COLUMN     "waiting_period_details" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "cover_benefits" (
    "id" TEXT NOT NULL,
    "cover_id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "details" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "icon" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cover_benefits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cover_faqs" (
    "id" TEXT NOT NULL,
    "cover_id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cover_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cover_benefits_cover_id_sort_order_idx" ON "cover_benefits"("cover_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "cover_benefits_cover_id_category_key" ON "cover_benefits"("cover_id", "category");

-- CreateIndex
CREATE INDEX "cover_faqs_cover_id_sort_order_idx" ON "cover_faqs"("cover_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "cover_faqs_cover_id_question_key" ON "cover_faqs"("cover_id", "question");

-- AddForeignKey
ALTER TABLE "cover_benefits" ADD CONSTRAINT "cover_benefits_cover_id_fkey" FOREIGN KEY ("cover_id") REFERENCES "covers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cover_faqs" ADD CONSTRAINT "cover_faqs_cover_id_fkey" FOREIGN KEY ("cover_id") REFERENCES "covers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
