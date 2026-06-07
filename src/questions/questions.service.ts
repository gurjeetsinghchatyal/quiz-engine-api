import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async create(quizId: string, createQuestionDto: CreateQuestionDto) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (createQuestionDto.correctOptionIndex >= createQuestionDto.options.length) {
      throw new BadRequestException('correctOptionIndex is out of bounds');
    }

    return this.prisma.question.create({
      data: {
        quizId,
        questionText: createQuestionDto.questionText,
        correctOptionIndex: createQuestionDto.correctOptionIndex,
        options: {
          create: createQuestionDto.options.map((opt, index) => ({
            optionText: opt,
            optionOrder: index,
          })),
        },
      },
      include: { options: true },
    });
  }

  async findByQuiz(quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return this.prisma.question.findMany({
      where: { quizId },
      include: {
        options: {
          orderBy: { optionOrder: 'asc' },
        },
      },
    });
  }

  async update(questionId: string, updateQuestionDto: UpdateQuestionDto) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      include: { options: true },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const optionsLength = updateQuestionDto.options?.length ?? question.options.length;
    const correctIndex = updateQuestionDto.correctOptionIndex ?? question.correctOptionIndex;

    if (correctIndex >= optionsLength) {
      throw new BadRequestException('correctOptionIndex is out of bounds');
    }

    if (updateQuestionDto.options) {
      // If options are provided, we replace them
      await this.prisma.questionOption.deleteMany({
        where: { questionId },
      });
    }

    return this.prisma.question.update({
      where: { id: questionId },
      data: {
        ...(updateQuestionDto.questionText && { questionText: updateQuestionDto.questionText }),
        ...(updateQuestionDto.correctOptionIndex !== undefined && { correctOptionIndex: updateQuestionDto.correctOptionIndex }),
        ...(updateQuestionDto.options && {
          options: {
            create: updateQuestionDto.options.map((opt, index) => ({
              optionText: opt,
              optionOrder: index,
            })),
          },
        }),
      },
      include: { options: true },
    });
  }

  async remove(questionId: string) {
    const question = await this.prisma.question.findUnique({ where: { id: questionId } });
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // QuestionOption uses cascade deletion implicitly? Wait, Prisma schemas didn't define onDelete: Cascade.
    // Let's delete options first to be safe.
    await this.prisma.questionOption.deleteMany({
      where: { questionId },
    });

    await this.prisma.question.delete({
      where: { id: questionId },
    });

    return { message: 'Question deleted successfully' };
  }
}
