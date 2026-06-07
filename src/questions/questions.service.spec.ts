import { Test, TestingModule } from '@nestjs/testing';
import { QuestionsService } from './questions.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('QuestionsService', () => {
  let service: QuestionsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionsService,
        {
          provide: PrismaService,
          useValue: {
            quiz: { findUnique: jest.fn() },
            question: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
            questionOption: { deleteMany: jest.fn() },
          },
        },
      ],
    }).compile();

    service = module.get<QuestionsService>(QuestionsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a question', async () => {
      jest.spyOn(prisma.quiz, 'findUnique').mockResolvedValue({ id: '1' } as any);
      jest.spyOn(prisma.question, 'create').mockResolvedValue({ id: 'q1', questionText: 'Test' } as any);

      const result = await service.create('1', {
        questionText: 'Test',
        options: ['A', 'B'],
        correctOptionIndex: 0,
      });

      expect(result.id).toBe('q1');
      expect(prisma.question.create).toHaveBeenCalled();
    });

    it('should throw BadRequestException if correctOptionIndex is out of bounds', async () => {
      jest.spyOn(prisma.quiz, 'findUnique').mockResolvedValue({ id: '1' } as any);

      await expect(
        service.create('1', {
          questionText: 'Test',
          options: ['A', 'B'],
          correctOptionIndex: 5,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('should update a question', async () => {
      jest.spyOn(prisma.question, 'findUnique').mockResolvedValue({
        id: 'q1',
        options: [{ id: 'o1' }, { id: 'o2' }],
      } as any);
      jest.spyOn(prisma.questionOption, 'deleteMany').mockResolvedValue({ count: 2 } as any);
      jest.spyOn(prisma.question, 'update').mockResolvedValue({ id: 'q1' } as any);

      await service.update('q1', { questionText: 'Updated', options: ['A', 'B'], correctOptionIndex: 1 });
      expect(prisma.question.update).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a question', async () => {
      jest.spyOn(prisma.question, 'findUnique').mockResolvedValue({ id: 'q1' } as any);
      jest.spyOn(prisma.questionOption, 'deleteMany').mockResolvedValue({ count: 2 } as any);
      jest.spyOn(prisma.question, 'delete').mockResolvedValue({ id: 'q1' } as any);

      const result = await service.remove('q1');
      expect(result.message).toBe('Question deleted successfully');
      expect(prisma.question.delete).toHaveBeenCalled();
    });
  });
});
