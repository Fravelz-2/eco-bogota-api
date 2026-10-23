import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { PointsModule } from '../points/points.module';
import { RecyclersModule } from '../recyclers/recyclers.module';
import { ReportsModule } from '../reports/reports.module';
import { OpenDataController } from './open-data.controller';

@Module({
  imports: [AnalyticsModule, PointsModule, RecyclersModule, ReportsModule],
  controllers: [OpenDataController],
})
export class OpenDataModule {}
