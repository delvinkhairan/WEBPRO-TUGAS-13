import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto, KategoriBuku } from './dto/create-book.dto';
import { FilterBookDto } from './dto/filter-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    const stok = createBookDto.stok ?? 1;
    const tersedia = createBookDto.tersedia ?? stok > 0;

    return this.prisma.book.create({
      data: {
        judul: createBookDto.judul,
        penulis: createBookDto.penulis,
        kategori: createBookDto.kategori ?? KategoriBuku.Teknologi,
        tahunTerbit: createBookDto.tahunTerbit,
        stok,
        tersedia,
        deskripsi: createBookDto.deskripsi,
      },
    });
  }

  async findAll(filter?: FilterBookDto): Promise<Book[]> {
    const where: Prisma.BookWhereInput = {};

    if (filter?.kategori) {
      where.kategori = filter.kategori;
    }

    if (filter?.tersedia !== undefined) {
      where.tersedia = filter.tersedia;
    }

    if (filter?.search?.trim()) {
      const keyword = filter.search.trim();
      where.OR = [
        { judul: { contains: keyword, mode: 'insensitive' } },
        { penulis: { contains: keyword, mode: 'insensitive' } },
        { deskripsi: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    return this.prisma.book.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats() {
    const [totalBuku, tersedia, tidakTersedia, stokAgg, perKategoriRaw] =
      await Promise.all([
        this.prisma.book.count(),
        this.prisma.book.count({ where: { tersedia: true } }),
        this.prisma.book.count({ where: { tersedia: false } }),
        this.prisma.book.aggregate({ _sum: { stok: true } }),
        this.prisma.book.groupBy({
          by: ['kategori'],
          _count: { id: true },
          _sum: { stok: true },
          orderBy: { kategori: 'asc' },
        }),
      ]);

    return {
      totalBuku,
      tersedia,
      tidakTersedia,
      totalStok: stokAgg._sum.stok ?? 0,
      perKategori: perKategoriRaw.map((row) => ({
        kategori: row.kategori,
        jumlahBuku: row._count.id,
        totalStok: row._sum.stok ?? 0,
      })),
    };
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException(`Buku dengan ID ${id} tidak ditemukan`);
    }

    return book;
  }

  async update(id: number, updateBookDto: UpdateBookDto): Promise<Book> {
    await this.findOne(id);

    const data: Prisma.BookUpdateInput = { ...updateBookDto };
    if (
      updateBookDto.stok !== undefined &&
      updateBookDto.tersedia === undefined
    ) {
      data.tersedia = updateBookDto.stok > 0;
    }

    return this.prisma.book.update({
      where: { id },
      data,
    });
  }

  async remove(id: number): Promise<Book> {
    await this.findOne(id);

    return this.prisma.book.delete({
      where: { id },
    });
  }
}
