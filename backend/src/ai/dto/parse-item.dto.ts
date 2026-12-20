import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseItemDto {
  @ApiProperty({
    example:
      'Simpan baterai LiPo 4S 5200mAh punya divisi AUV di Lemari A Rak 2, kondisi baru di-charge 80% di dalam safe bag merah.',
    description:
      'Teks bebas deskripsi barang yang akan diubah AI menjadi draf terstruktur (5–600 karakter)',
  })
  @IsString()
  @IsNotEmpty({ message: 'Teks deskripsi tidak boleh kosong' })
  @MinLength(5, { message: 'Teks deskripsi minimal 5 karakter' })
  @MaxLength(600, { message: 'Teks deskripsi maksimal 600 karakter' })
  rawText: string;
}
