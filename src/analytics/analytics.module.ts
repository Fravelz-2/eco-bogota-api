import { Module } from '@nestjs/common';
import {
  AdminAnalyticsController,
  AdminArticlesController,
} from './admin-articles.controller';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  controllers: [
    AnalyticsController,
    AdminArticlesController,
    AdminAnalyticsController,
  ],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
