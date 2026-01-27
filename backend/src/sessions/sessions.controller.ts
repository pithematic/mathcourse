import { Controller, Get, Param, Query } from '@nestjs/common';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  findAll(@Query('moduleId') moduleId?: string) {
    return this.sessionsService.findAll(moduleId);
  }

  @Get('outline')
  getOutline() {
    return this.sessionsService.getOutline();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }
}
