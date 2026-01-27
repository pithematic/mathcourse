import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async findBySession(sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session with ID ${sessionId} not found`);
    }

    return this.prisma.question.findMany({
      where: { sessionId },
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
    });
  }

  async findOne(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        session: {
          select: { id: true, title: true },
        },
      },
    });

    if (!question) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }

    return question;
  }

  async checkAnswer(id: string, userAnswer: unknown) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      select: {
        id: true,
        type: true,
        answerJson: true,
        explanationHtml: true,
      },
    });

    if (!question) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }

    const correctAnswer = question.answerJson;
    let isCorrect = false;

    if (question.type === 'single_choice') {
      isCorrect = userAnswer === correctAnswer;
    } else if (question.type === 'multiple_choice') {
      const userAnswerArr = Array.isArray(userAnswer) ? userAnswer.sort() : [];
      const correctArr = Array.isArray(correctAnswer) ? correctAnswer.sort() : [];
      isCorrect = JSON.stringify(userAnswerArr) === JSON.stringify(correctArr);
    } else if (question.type === 'fill_blank') {
      if (Array.isArray(correctAnswer)) {
        const userAnswerArr = Array.isArray(userAnswer) ? userAnswer : [];
        isCorrect =
          userAnswerArr.length === correctAnswer.length &&
          userAnswerArr.every((ans, idx) => ans === correctAnswer[idx]);
      } else {
        isCorrect = userAnswer === correctAnswer;
      }
    }

    return {
      isCorrect,
      correctAnswer,
      explanation: question.explanationHtml,
    };
  }
}
