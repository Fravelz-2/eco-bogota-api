import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import { CreateChallengeDto } from '../analytics/dto/admin-article.dto';
import { throttleEnv } from '../config/throttle-env';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { JwtPayload } from '../auth/jwt.strategy';
import { ChallengesService } from './challenges.service';

@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challenges: ChallengesService) {}

  @Get('active')
  @Throttle({
    publicRead: {
      limit: throttleEnv.publicRead.limit,
      ttl: throttleEnv.publicRead.ttl,
    },
  })
  active() {
    return this.challenges.listActive();
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  mine(@Req() req: { user: JwtPayload }) {
    return this.challenges.findMine(req.user.sub);
  }

  @Post(':id/join')
  @HttpCode(201)
  @UseGuards(AuthGuard('jwt'))
  join(@Req() req: { user: JwtPayload }, @Param('id') id: string) {
    return this.challenges.join(req.user.sub, id);
  }

  @Post('admin')
  @HttpCode(201)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  adminCreate(@Body() dto: CreateChallengeDto) {
    return this.challenges.adminCreate(dto);
  }
}
