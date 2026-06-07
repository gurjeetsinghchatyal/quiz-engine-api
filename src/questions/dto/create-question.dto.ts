import { IsString, IsNotEmpty, IsArray, ArrayMinSize, ArrayMaxSize, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionDto {
  @ApiProperty({ example: 'What is Node.js?' })
  @IsString()
  @IsNotEmpty()
  questionText: string;

  @ApiProperty({ example: ['Runtime', 'Database', 'Browser', 'Language'] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  options: string[];

  @ApiProperty({ example: 0 })
  @IsInt()
  @Min(0)
  correctOptionIndex: number;
}
