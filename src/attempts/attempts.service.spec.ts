import { Test, TestingModule } from '@nestjs/testing';
import { AttemptsService } from './attempts.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';

describe('AttemptsService', () => {
  let service: AttemptsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttemptsService,
        {
          provide: PrismaService,
          useValue: {
            quiz: { findUnique: jest.fn() },
            quizAttempt: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
            $transaction: jest.fn(async (cb) => {
              await cb({ userAnswer: { createMany: jest.fn() }, quizAttempt: { update: jest.fn() } });
            }),
            userAnswer: { createMany: jest.fn() },
          },
        },
      ],
    }).compile();

    service = module.get<AttemptsService>(AttemptsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('startQuiz', () => {
    it('should start quiz successfully and omit correct answers', async () => {
      jest.spyOn(prisma.quiz, 'findUnique').mockResolvedValue({
        id: '1',
        title: 'Quiz 1',
        questions: [
          { id: 'q1', correctOptionIndex: 0, questionText: 'Q1', createdAt: new Date() },
        ],
      } as any);
      jest.spyOn(prisma.quizAttempt, 'create').mockResolvedValue({ id: 'a1' } as any);

      const result = await service.startQuiz('1', 'u1');
      expect(result.questions[0]).not.toHaveProperty('correctOptionIndex');
      expect(result.questions[0]).toHaveProperty('questionText');
      expect(prisma.quizAttempt.create).toHaveBeenCalled();
    });
  });

  describe('submitQuiz - Scoring', () => {
    const mockAttempt = (userId = 'u1', submittedAt = null) => ({
      id: 'a1',
      userId,
      submittedAt,
      startedAt: new Date(),
      quiz: {
        timeLimit: null,
        questions: [
          { id: 'q1', correctOptionIndex: 0 },
          { id: 'q2', correctOptionIndex: 1 },
        ],
      },
    });

    it('should score 100% correct', async () => {
      jest.spyOn(prisma.quizAttempt, 'findUnique').mockResolvedValue(mockAttempt() as any);
      const res = await service.submitQuiz('a1', 'u1', {
        answers: [
          { questionId: 'q1', selectedOption: 0 },
          { questionId: 'q2', selectedOption: 1 },
        ],
      });
      expect(res.score).toBe(2);
      expect(res.percentage).toBe(100);
    });

    it('should score 50% correct', async () => {
      jest.spyOn(prisma.quizAttempt, 'findUnique').mockResolvedValue(mockAttempt() as any);
      const res = await service.submitQuiz('a1', 'u1', {
        answers: [
          { questionId: 'q1', selectedOption: 0 },
          { questionId: 'q2', selectedOption: 0 }, // wrong
        ],
      });
      expect(res.score).toBe(1);
      expect(res.percentage).toBe(50);
    });

    it('should score 0% correct', async () => {
      jest.spyOn(prisma.quizAttempt, 'findUnique').mockResolvedValue(mockAttempt() as any);
      const res = await service.submitQuiz('a1', 'u1', {
        answers: [
          { questionId: 'q1', selectedOption: 1 }, // wrong
          { questionId: 'q2', selectedOption: 0 }, // wrong
        ],
      });
      expect(res.score).toBe(0);
      expect(res.percentage).toBe(0);
    });
  });

  describe('submitQuiz - Constraints', () => {
    it('should throw ConflictException on duplicate submission', async () => {
      jest.spyOn(prisma.quizAttempt, 'findUnique').mockResolvedValue({
        id: 'a1',
        userId: 'u1',
        submittedAt: new Date(),
      } as any);

      await expect(service.submitQuiz('a1', 'u1', { answers: [] })).rejects.toThrow(ConflictException);
    });
  });
});
