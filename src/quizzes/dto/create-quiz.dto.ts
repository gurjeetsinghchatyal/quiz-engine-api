import { IsNotEmpty, IsOptional, IsString, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateQuizDto {
  @ApiProperty({ example: 'JavaScript Fundamentals', description: 'Title of the quiz' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Basic JS Quiz', description: 'Description of the quiz' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 30, description: 'Time limit in minutes', minimum: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  timeLimit?: number;
}
