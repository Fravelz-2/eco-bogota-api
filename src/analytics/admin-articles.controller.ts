import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AnalyticsService } from './analytics.service';
import { CreateArticleDto, UpdateArticleDto } from './dto/admin-article.dto';

@Controller('admin/articles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminArticlesController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateArticleDto) {
    return this.analytics.createArticle(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateArticleDto) {
    return this.analytics.updateArticle(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.analytics.removeArticle(id);
  }
}

@Controller('admin/analytics')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminAnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get('timeseries')
  timeseries(@Query('days') days?: string) {
    return this.analytics.timeseries(days ? Number(days) : 30);
  }
}
