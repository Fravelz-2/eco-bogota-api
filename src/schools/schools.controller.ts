import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '@nestjs/passport';
import { JwtPayload } from '../auth/jwt.strategy';
import { throttleEnv } from '../config/throttle-env';
import { SchoolsService } from './schools.service';

@Controller('schools')
export class SchoolsController {
  constructor(private readonly schools: SchoolsService) {}

  @Get('rankings')
  @Throttle({
    publicRead: {
      limit: throttleEnv.publicRead.limit,
      ttl: throttleEnv.publicRead.ttl,
    },
  })
  rankings() {
    return this.schools.rankings();
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  mine(@Req() req: { user: JwtPayload }) {
    return this.schools.findMine(req.user.sub);
  }
}
