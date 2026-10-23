import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { throttleEnv } from '../config/throttle-env';
import { ClassifyDto } from './dto/classify.dto';
import { ClassificationsService } from './classifications.service';
import { JwtPayload } from '../auth/jwt.strategy';

@Controller('classifications')
export class ClassificationsController {
  constructor(private readonly service: ClassificationsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @Throttle({
    classifications: {
      limit: throttleEnv.classifications.limit,
      ttl: throttleEnv.classifications.ttl,
    },
  })
  classify(@Req() req: { user: JwtPayload }, @Body() body: ClassifyDto) {
    return this.service.classify(req.user.sub, body.hint, body.imageBase64);
  }

  @Get('me/stats')
  @UseGuards(AuthGuard('jwt'))
  stats(@Req() req: { user: JwtPayload }) {
    return this.service.userStats(req.user.sub);
  }
}
