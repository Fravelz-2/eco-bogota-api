import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from '@prisma/client';
import { ArticlesQueryDto } from '../common/query.dto';
import { throttleEnv } from '../config/throttle-env';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AnalyticsService } from './analytics.service';

@Controller()
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get('admin/dashboard')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  dashboard() {
    return this.analytics.dashboard();
  }

  @Get('articles')
  @Throttle({
    publicRead: {
      limit: throttleEnv.publicRead.limit,
      ttl: throttleEnv.publicRead.ttl,
    },
  })
  articles(@Query() query: ArticlesQueryDto) {
    return this.analytics.articles(query.page, query.limit);
  }

  @Get('articles/:slug')
  @Throttle({
    publicRead: {
      limit: throttleEnv.publicRead.limit,
      ttl: throttleEnv.publicRead.ttl,
    },
  })
  articleBySlug(@Param('slug') slug: string) {
    return this.analytics.findArticleBySlug(slug);
  }
}
