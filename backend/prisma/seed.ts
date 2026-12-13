import { KategoriBuku, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('pustaka123', 10);

  const demoUser = await prisma.user.upsert({
    where: { email: 'admin@pustakahub.id' },
    update: {},
    create: {
      name: 'Pustakawan Demo',
      email: 'admin@pustakahub.id',
      passwordHash,
      role: 'admin',
    },
  });

  console.log(`Akun demo siap: ${demoUser.email} (password: pustaka123)`);

  const bookCount = await prisma.book.count();
  if (bookCount === 0) {
    await prisma.book.createMany({
      data: [
        {
          judul: 'The Pragmatic Programmer',
          penulis: 'Andrew Hunt & David Thomas',
          kategori: KategoriBuku.Teknologi,
          tahunTerbit: 2019,
          stok: 5,
          tersedia: true,
          deskripsi: 'Panduan praktis pengembangan perangkat lunak modern.',
        },
        {
          judul: 'Laskar Pelangi',
          penulis: 'Andrea Hirata',
          kategori: KategoriBuku.Fiksi,
          tahunTerbit: 2005,
          stok: 4,
          tersedia: true,
          deskripsi: 'Kisah inspiratif pendidikan anak-anak di Belitung.',
        },
        {
          judul: 'Sapiens: Riwayat Singkat Umat Manusia',
          penulis: 'Yuval Noah Harari',
          kategori: KategoriBuku.Sejarah,
          tahunTerbit: 2015,
          stok: 3,
          tersedia: true,
          deskripsi: 'Sejarah evolusi peradaban manusia dari masa purba.',
        },
      ],
    });
    console.log('Seed awal 3 buku berhasil ditambahkan.');
  }
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
