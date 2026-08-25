-- AlterTable
ALTER TABLE "Bookmark" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
