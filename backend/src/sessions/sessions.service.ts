import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VideosService } from '../videos/videos.service';

@Injectable()
export class SessionsService {
  constructor(
    private prisma: PrismaService,
    private videosService: VideosService,
  ) {}

  async findAll(moduleId?: string) {
    return this.prisma.session.findMany({
      where: moduleId ? { moduleId } : undefined,
      orderBy: { sortOrder: 'asc' },
      include: {
        module: {
          select: { id: true, name: true, color: true },
        },
        _count: {
          select: { questions: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const session = await this.prisma.session.findUnique({
      where: { id },
      include: {
        module: {
          select: { id: true, name: true, color: true },
        },
        questions: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            externalId: true,
            type: true,
            stemHtml: true,
            optionsJson: true,
            difficulty: true,
            tags: true,
            sortOrder: true,
          },
        },
      },
    });

    if (!session) {
      throw new NotFoundException(`Session with ID ${id} not found`);
    }

    // 添加视频 URL
    const videoUrl = this.videosService.getVideoUrl(session.videoStorageKey);

    return {
      ...session,
      videoUrl,
    };
  }

  async getOutline() {
    const modules = await this.prisma.module.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        sessions: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            subtitle: true,
            difficulty: true,
            isFree: true,
            videoDuration: true,
            sortOrder: true,
            _count: {
              select: { questions: true },
            },
          },
        },
      },
    });

    return modules;
  }
}
