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
import { ReportsQueryDto } from '../common/query.dto';
import { throttleEnv } from '../config/throttle-env';
import { JwtPayload } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import {
  CreateReportDto,
  UpdateReportStatusDto,
} from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @HttpCode(201)
  @UseGuards(AuthGuard('jwt'))
  @Throttle({
    reports: {
      limit: throttleEnv.reports.limit,
      ttl: throttleEnv.reports.ttl,
    },
  })
  create(@Req() req: { user: JwtPayload }, @Body() body: CreateReportDto) {
    return this.reportsService.create({ ...body, userId: req.user.sub });
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  findMine(@Req() req: { user: JwtPayload }, @Query() query: ReportsQueryDto) {
    return this.reportsService.findByUser(
      req.user.sub,
      query.page,
      query.limit,
    );
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() query: ReportsQueryDto) {
    return this.reportsService.findAll(query.status, query.page, query.limit);
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  updateStatus(@Param('id') id: string, @Body() body: UpdateReportStatusDto) {
    return this.reportsService.updateStatus(id, body.status, body.reason);
  }
}
