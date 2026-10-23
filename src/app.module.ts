import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { AppThrottlerGuard } from './common/app-throttler.guard';
import { RequestIdMiddleware } from './common/request-id.middleware';
import { createThrottlerModuleOptions } from './config/throttle-module.config';
import { AuthModule } from './auth/auth.module';
import { PointsModule } from './points/points.module';
import { RecyclersModule } from './recyclers/recyclers.module';
import { ClassificationsModule } from './classifications/classifications.module';
import { ReportsModule } from './reports/reports.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { PrismaModule } from './prisma/prisma.module';
import { OpenDataModule } from './open-data/open-data.module';
import { ChallengesModule } from './challenges/challenges.module';
import { SchoolsModule } from './schools/schools.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AppController } from './app.controller';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    SentryModule.forRoot(),
    CommonModule,
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: process.env.NODE_ENV === 'production',
    }),
    ThrottlerModule.forRoot(createThrottlerModuleOptions()),
    PrismaModule,
    AuthModule,
    PointsModule,
    RecyclersModule,
    ClassificationsModule,
    ReportsModule,
    AnalyticsModule,
    OpenDataModule,
    ChallengesModule,
    SchoolsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    {
      provide: APP_GUARD,
      useClass: AppThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
