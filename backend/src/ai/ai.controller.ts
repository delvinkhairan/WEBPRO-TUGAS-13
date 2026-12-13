import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { ExtractBookDto } from './dto/extract-book.dto';

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('status')
  @ApiOperation({
    summary:
      'Melihat status konfigurasi provider AI (tidak pernah menampilkan API key)',
  })
  getStatus() {
    return this.aiService.getStatus();
  }

  @Post('extract-book')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      'Mengekstrak teks bebas menjadi draf metadata buku terstruktur (Human-in-the-Loop, tidak langsung menyimpan ke DB)',
  })
  extractBook(
    @Body() dto: ExtractBookDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.aiService.extractBookDraft(dto.rawText, req.user.sub);
  }
}
