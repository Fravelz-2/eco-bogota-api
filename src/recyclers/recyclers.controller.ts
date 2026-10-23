import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import { RecyclersQueryDto } from '../common/query.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { JwtPayload } from '../auth/jwt.strategy';
import { throttleEnv } from '../config/throttle-env';
import { ApplyRecyclerDto } from './dto/apply-recycler.dto';
import { RecyclersService } from './recyclers.service';

@Controller('recyclers')
export class RecyclersController {
  constructor(private readonly recyclersService: RecyclersService) {}

  @Get()
  @Throttle({
    publicRead: {
      limit: throttleEnv.publicRead.limit,
      ttl: throttleEnv.publicRead.ttl,
    },
  })
  findVerified(@Query() query: RecyclersQueryDto) {
    return this.recyclersService.findVerified(
      query.material,
      query.page,
      query.limit,
    );
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@Req() req: { user: JwtPayload }) {
    return this.recyclersService.findByUserId(req.user.sub);
  }

  @Post('apply')
  @HttpCode(201)
  @UseGuards(AuthGuard('jwt'))
  @Throttle({
    recyclerApply: {
      limit: throttleEnv.recyclerApply.limit,
      ttl: throttleEnv.recyclerApply.ttl,
    },
  })
  apply(@Req() req: { user: JwtPayload }, @Body() body: ApplyRecyclerDto) {
    return this.recyclersService.apply(req.user.sub, body);
  }

  @Get('admin/pending')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findPending(@Query() query: RecyclersQueryDto) {
    return this.recyclersService.findPending(query.page, query.limit);
  }

  @Patch('admin/:id/verify')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  verify(@Param('id') id: string) {
    return this.recyclersService.verify(id);
  }

  @Patch('admin/:id/reject')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  reject(@Param('id') id: string) {
    return this.recyclersService.reject(id);
  }
}
