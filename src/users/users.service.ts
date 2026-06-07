import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async getHistory(userId: string) {
    const attempts = await this.prisma.quizAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      include: {
        quiz: { 
          select: { 
            title: true,
            _count: { select: { questions: true } }
          } 
        },
      },
      orderBy: { startedAt: 'desc' },
    });

    return attempts.map(attempt => {
      const totalQuestions = attempt.quiz._count.questions;
      const percentage = (totalQuestions > 0 && attempt.score !== null) ? (attempt.score / totalQuestions) * 100 : 0;
      
      return {
        attemptId: attempt.id,
        quizId: attempt.quizId,
        quizTitle: attempt.quiz.title,
        score: attempt.score,
        percentage,
        attemptDate: attempt.startedAt,
      };
    });
  }
}
