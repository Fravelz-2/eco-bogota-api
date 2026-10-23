import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export type PaginatedResult<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export function resolvePagination(
  page = 1,
  limit = 50,
  maxLimit = 100,
): { skip: number; take: number; page: number; limit: number } {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), maxLimit);
  return {
    page: safePage,
    limit: safeLimit,
    take: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}

export async function paginatedFindMany<T>(
  findMany: (args: { skip: number; take: number }) => Promise<T[]>,
  count: () => Promise<number>,
  page = 1,
  limit = 50,
  maxLimit = 100,
): Promise<PaginatedResult<T>> {
  const {
    skip,
    take,
    page: p,
    limit: l,
  } = resolvePagination(page, limit, maxLimit);
  const [data, total] = await Promise.all([findMany({ skip, take }), count()]);
  return {
    data,
    meta: {
      page: p,
      limit: l,
      total,
      totalPages: Math.max(1, Math.ceil(total / l)),
    },
  };
}
