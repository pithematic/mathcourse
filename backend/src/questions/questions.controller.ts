import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get('session/:sessionId')
  findBySession(@Param('sessionId') sessionId: string) {
    return this.questionsService.findBySession(sessionId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.questionsService.findOne(id);
  }

  @Post(':id/check')
  checkAnswer(@Param('id') id: string, @Body('answer') answer: unknown) {
    return this.questionsService.checkAnswer(id, answer);
  }
}
