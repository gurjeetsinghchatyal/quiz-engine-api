import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

@Injectable()
export class AttemptsService {
  constructor(private prisma: PrismaService) {}

  async startQuiz(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          include: { options: { orderBy: { optionOrder: 'asc' } } },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (quiz.questions.length === 0) {
      throw new BadRequestException('Quiz contains no questions');
    }

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        quizId,
        userId,
      },
    });

    const safeQuestions = quiz.questions.map((q) => {
      const { correctOptionIndex, createdAt, ...safeQuestion } = q;
      return safeQuestion;
    });

    return {
      attemptId: attempt.id,
      quizId: quiz.id,
      title: quiz.title,
      timeLimit: quiz.timeLimit,
      questions: safeQuestions,
    };
  }

  async submitQuiz(attemptId: string, userId: string, submitQuizDto: SubmitQuizDto) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quiz: {
          include: { questions: true },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.userId !== userId) {
      throw new ForbiddenException('Attempt does not belong to this user');
    }

    if (attempt.submittedAt) {
      throw new ConflictException('Attempt already submitted');
    }

    const now = new Date();
    if (attempt.quiz.timeLimit) {
      const diffInMinutes = (now.getTime() - attempt.startedAt.getTime()) / 60000;
      // Added a 1 minute grace period for network latency
      if (diffInMinutes > attempt.quiz.timeLimit + 1) {
        throw new BadRequestException('Quiz time limit exceeded');
      }
    }

    const questionsMap = new Map(attempt.quiz.questions.map((q) => [q.id, q]));
    
    let score = 0;
    const answerRecords: { attemptId: string; questionId: string; selectedOption: number; isCorrect: boolean }[] = [];
    const responseAnswers: { questionId: string; selectedOption: number; correctAnswer: number; isCorrect: boolean }[] = [];

    for (const answer of submitQuizDto.answers) {
      const question = questionsMap.get(answer.questionId);
      if (!question) {
        throw new BadRequestException(`Question ${answer.questionId} does not belong to this quiz`);
      }

      const isCorrect = question.correctOptionIndex === answer.selectedOption;
      if (isCorrect) {
        score++;
      }

      answerRecords.push({
        attemptId: attempt.id,
        questionId: question.id,
        selectedOption: answer.selectedOption,
        isCorrect,
      });

      responseAnswers.push({
        questionId: question.id,
        selectedOption: answer.selectedOption,
        correctAnswer: question.correctOptionIndex,
        isCorrect,
      });
    }

    const totalQuestions = attempt.quiz.questions.length;
    const percentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;

    await this.prisma.$transaction(async (prisma) => {
      await prisma.userAnswer.createMany({
        data: answerRecords,
      });

      await prisma.quizAttempt.update({
        where: { id: attempt.id },
        data: {
          score,
          submittedAt: now,
        },
      });
    });

    return {
      attemptId: attempt.id,
      score,
      totalQuestions,
      percentage,
      answers: responseAnswers,
    };
  }

  async getAttempt(attemptId: string, userId: string) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: true,
        quiz: {
          select: { questions: true },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.userId !== userId) {
      throw new ForbiddenException('Attempt does not belong to this user');
    }

    const totalQuestions = attempt.quiz.questions.length;
    const percentage = totalQuestions > 0 && attempt.score !== null ? (attempt.score / totalQuestions) * 100 : 0;

    return {
      attemptId: attempt.id,
      score: attempt.score,
      percentage,
      submittedAt: attempt.submittedAt,
      answers: attempt.answers,
    };
  }
}
