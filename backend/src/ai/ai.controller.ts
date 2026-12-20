import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { ParseItemDto } from './dto/parse-item.dto.js';

@ApiTags('3. Asisten AI (Human-in-the-Loop)')
@ApiBearerAuth('jwt')
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @ApiOperation({
    summary: 'Ubah teks bebas menjadi draf terstruktur form barang lab (tidak otomatis disimpan ke DB)',
  })
  @Post('parse-item')
  async parseItem(
    @Body() dto: ParseItemDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const data = await this.aiService.parseItemDraft(dto.rawText, req.user);
    return {
      statusCode: 200,
      message: data.fallbackUsed
        ? 'Draf AI dibuat dengan nilai fallback. Mohon periksa kembali sebelum menyimpan.'
        : 'Berhasil membuat draf barang dari AI. Silakan periksa sebelum menyimpan.',
      data,
    };
  }
}
