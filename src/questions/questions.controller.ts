import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Questions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post('quizzes/:quizId/questions')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a question for a quiz (Admin only)' })
  @ApiResponse({ status: 201, description: 'Question created successfully.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 404, description: 'Quiz Not Found.' })
  create(
    @Param('quizId', ParseUUIDPipe) quizId: string,
    @Body() createQuestionDto: CreateQuestionDto,
  ) {
    return this.questionsService.create(quizId, createQuestionDto);
  }

  @Get('quizzes/:quizId/questions')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all questions for a quiz (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of questions.' })
  @ApiResponse({ status: 404, description: 'Quiz Not Found.' })
  findByQuiz(@Param('quizId', ParseUUIDPipe) quizId: string) {
    return this.questionsService.findByQuiz(quizId);
  }

  @Put('questions/:questionId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a question (Admin only)' })
  @ApiResponse({ status: 200, description: 'Question updated successfully.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 404, description: 'Question Not Found.' })
  update(
    @Param('questionId', ParseUUIDPipe) questionId: string,
    @Body() updateQuestionDto: UpdateQuestionDto,
  ) {
    return this.questionsService.update(questionId, updateQuestionDto);
  }

  @Delete('questions/:questionId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a question (Admin only)' })
  @ApiResponse({ status: 200, description: 'Question deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Question Not Found.' })
  remove(@Param('questionId', ParseUUIDPipe) questionId: string) {
    return this.questionsService.remove(questionId);
  }
}
