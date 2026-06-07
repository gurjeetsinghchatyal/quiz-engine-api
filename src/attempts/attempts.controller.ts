import { Controller, Post, Get, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Attempts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  @Post('quizzes/:quizId/start')
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Start a quiz (User only)' })
  @ApiResponse({ status: 201, description: 'Quiz started successfully, returning questions.' })
  @ApiResponse({ status: 400, description: 'Bad Request (e.g. no questions).' })
  @ApiResponse({ status: 404, description: 'Quiz Not Found.' })
  startQuiz(
    @Param('quizId', ParseUUIDPipe) quizId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.attemptsService.startQuiz(quizId, user.id);
  }

  @Post('attempts/:attemptId/submit')
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Submit a quiz attempt (User only)' })
  @ApiResponse({ status: 201, description: 'Quiz submitted and graded successfully.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Attempt does not belong to user).' })
  @ApiResponse({ status: 404, description: 'Attempt Not Found.' })
  @ApiResponse({ status: 409, description: 'Attempt already submitted.' })
  submitQuiz(
    @Param('attemptId', ParseUUIDPipe) attemptId: string,
    @Body() submitQuizDto: SubmitQuizDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.attemptsService.submitQuiz(attemptId, user.id, submitQuizDto);
  }

  @Get('attempts/:attemptId')
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Get details of a quiz attempt (User only)' })
  @ApiResponse({ status: 200, description: 'Return attempt details.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  @ApiResponse({ status: 404, description: 'Attempt Not Found.' })
  getAttempt(
    @Param('attemptId', ParseUUIDPipe) attemptId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.attemptsService.getAttempt(attemptId, user.id);
  }
}
