import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ReportStatus } from '@prisma/client';
import { PaginationQueryDto } from './pagination';

export class PointsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @IsOptional()
  material?: string;

  /** Bounding box: south,west,north,east (comma-separated) */
  @IsOptional()
  @IsString()
  bbox?: string;
}

export class RecyclersQueryDto extends PaginationQueryDto {
  @IsOptional()
  material?: string;
}

export class ReportsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;
}

export class ArticlesQueryDto extends PaginationQueryDto {}

export class OpenDataPaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  /** Bounding box: south,west,north,east */
  @IsOptional()
  @IsString()
  bbox?: string;
}
