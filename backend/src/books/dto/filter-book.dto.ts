import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { KategoriBuku } from './create-book.dto';

export class FilterBookDto {
  @ApiPropertyOptional({ enum: KategoriBuku })
  @IsOptional()
  @IsEnum(KategoriBuku, {
    message:
      'Kategori harus salah satu dari: Teknologi, Fiksi, Sains, Bisnis, Sejarah',
  })
  kategori?: KategoriBuku;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean({ message: 'Parameter tersedia harus true atau false' })
  tersedia?: boolean;

  @ApiPropertyOptional({ example: 'clean' })
  @IsOptional()
  @IsString()
  search?: string;
}
