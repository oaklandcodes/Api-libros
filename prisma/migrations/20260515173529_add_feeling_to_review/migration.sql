-- CreateEnum
CREATE TYPE "Feeling" AS ENUM ('ASOMBRO', 'REFLEXION', 'MELANCOLIA', 'TENSION', 'PASION', 'ALEGRIA', 'TRANQUILIDAD', 'MIEDO');

-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "feeling" "Feeling";
