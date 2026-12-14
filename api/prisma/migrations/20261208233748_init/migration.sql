-- CreateEnum
CREATE TYPE "food_data_type" AS ENUM ('FOUNDATION', 'SR_LEGACY', 'BRANDED');

-- CreateTable
CREATE TABLE "food" (
    "id" SERIAL NOT NULL,
    "fdc_id" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "data_type" "food_data_type" NOT NULL,
    "brand" TEXT,
    "protein" DECIMAL(7,2) NOT NULL,
    "carbs" DECIMAL(7,2) NOT NULL,
    "fat" DECIMAL(7,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "food_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_portion" (
    "id" SERIAL NOT NULL,
    "food_id" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "gram_weight" DECIMAL(7,2) NOT NULL,

    CONSTRAINT "food_portion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "food_fdc_id_key" ON "food"("fdc_id");

-- CreateIndex
CREATE INDEX "food_portion_food_id_idx" ON "food_portion"("food_id");

-- AddForeignKey
ALTER TABLE "food_portion" ADD CONSTRAINT "food_portion_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "food"("id") ON DELETE CASCADE ON UPDATE CASCADE;
