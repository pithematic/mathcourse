import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';

@Controller('images')
export class ImagesController {
  private readonly contentDir = path.join(__dirname, '../../../课程内容');

  @Get(':sessionIndex/:filename')
  getImage(
    @Param('sessionIndex') sessionIndex: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    // 安全检查：防止路径遍历攻击
    if (sessionIndex.includes('..') || filename.includes('..')) {
      throw new NotFoundException('Invalid path');
    }

    const imagePath = path.join(
      this.contentDir,
      'sessions',
      sessionIndex,
      'questions',
      filename,
    );

    if (!fs.existsSync(imagePath)) {
      throw new NotFoundException(`Image not found: ${filename}`);
    }

    // 根据扩展名设置 Content-Type
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400'); // 缓存1天

    const fileStream = fs.createReadStream(imagePath);
    fileStream.pipe(res);
  }
}
