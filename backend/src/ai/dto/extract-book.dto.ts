import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ExtractBookDto {
  @ApiProperty({
    description:
      'Teks bebas berisi informasi/catatan buku yang akan diekstrak menjadi draf terstruktur oleh AI',
    example:
      'Baru masuk buku Clean Architecture karya Robert C. Martin terbitan 2017, membahas arsitektur software modular dan pemisahan layer, stok 4 eksemplar di rak teknologi.',
    minLength: 10,
    maxLength: 2000,
  })
  @IsString({ message: 'Teks input harus berupa string.' })
  @IsNotEmpty({ message: 'Teks input tidak boleh kosong.' })
  @MinLength(10, {
    message: 'Teks input terlalu pendek (minimal 10 karakter).',
  })
  @MaxLength(2000, {
    message: 'Teks input terlalu panjang (maksimal 2000 karakter).',
  })
  rawText: string;
}
