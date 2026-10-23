import { Controller, Get, Param, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PointsQueryDto } from '../common/query.dto';
import { throttleEnv } from '../config/throttle-env';
import { PointsService } from './points.service';

@Controller('points')
@Throttle({
  publicRead: {
    limit: throttleEnv.publicRead.limit,
    ttl: throttleEnv.publicRead.ttl,
  },
})
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get()
  findAll(@Query() query: PointsQueryDto) {
    return this.pointsService.findAll(
      query.lat,
      query.lng,
      query.material,
      query.page,
      query.limit,
      undefined,
      query.bbox,
    );
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.pointsService.findBySlug(slug);
  }
}
