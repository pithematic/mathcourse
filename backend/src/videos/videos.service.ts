import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class VideosService {
  private readonly publicUrl: string;

  constructor(private configService: ConfigService) {
    this.publicUrl = this.configService.get<string>(
      'CLOUDFLARE_R2_PUBLIC_URL',
      '',
    );
  }

  /**
   * 根据存储键生成公开访问 URL
   */
  getVideoUrl(storageKey: string | null): string | null {
    if (!storageKey || !this.publicUrl) {
      return null;
    }
    return `${this.publicUrl}/${storageKey}`;
  }
}
