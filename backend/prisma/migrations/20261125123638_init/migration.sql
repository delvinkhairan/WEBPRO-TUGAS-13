-- CreateEnum
CREATE TYPE "KategoriBuku" AS ENUM ('Teknologi', 'Fiksi', 'Sains', 'Bisnis', 'Sejarah');

-- CreateTable
CREATE TABLE "books" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "kategori" "KategoriBuku" NOT NULL DEFAULT 'Teknologi',
    "tahunTerbit" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL DEFAULT 1,
    "tersedia" BOOLEAN NOT NULL DEFAULT true,
    "deskripsi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "books_pkey" PRIMARY KEY ("id")
);
