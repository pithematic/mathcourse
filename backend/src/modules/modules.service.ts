import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ModulesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.module.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { sessions: true },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.module.findUnique({
      where: { id },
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
          },
        },
      },
    });
  }
}
