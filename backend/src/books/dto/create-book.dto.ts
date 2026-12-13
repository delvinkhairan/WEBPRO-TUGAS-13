import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export enum KategoriBuku {
  Teknologi = 'Teknologi',
  Fiksi = 'Fiksi',
  Sains = 'Sains',
  Bisnis = 'Bisnis',
  Sejarah = 'Sejarah',
}

export class CreateBookDto {
  @ApiProperty({ example: 'The Pragmatic Programmer' })
  @IsString()
  @IsNotEmpty({ message: 'Judul buku tidak boleh kosong' })
  judul: string;

  @ApiProperty({ example: 'Andrew Hunt & David Thomas' })
  @IsString()
  @IsNotEmpty({ message: 'Nama penulis tidak boleh kosong' })
  penulis: string;

  @ApiPropertyOptional({ enum: KategoriBuku, default: KategoriBuku.Teknologi })
  @IsEnum(KategoriBuku, {
    message:
      'Kategori harus salah satu dari: Teknologi, Fiksi, Sains, Bisnis, Sejarah',
  })
  @IsOptional()
  kategori?: KategoriBuku;

  @ApiProperty({ example: 2019, minimum: 1900, maximum: 2030 })
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2030)
  tahunTerbit: number;

  @ApiPropertyOptional({ example: 5, minimum: 0, default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  stok?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  tersedia?: boolean;

  @ApiPropertyOptional({
    example: 'Panduan praktis pengembangan perangkat lunak modern.',
  })
  @IsString()
  @IsOptional()
  deskripsi?: string;
}
