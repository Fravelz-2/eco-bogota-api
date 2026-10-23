import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ClassifyDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  hint?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2_000_000)
  imageBase64?: string;
}
