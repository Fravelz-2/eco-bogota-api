import {
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtPayload } from '../auth/jwt.strategy';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@Req() req: { user: JwtPayload }, @Query('unread') unread?: string) {
    return this.notifications.findForUser(req.user.sub, unread === 'true');
  }

  @Get('unread-count')
  count(@Req() req: { user: JwtPayload }) {
    return this.notifications.unreadCount(req.user.sub);
  }

  @Patch(':id/read')
  markRead(@Req() req: { user: JwtPayload }, @Param('id') id: string) {
    return this.notifications.markRead(req.user.sub, id);
  }
}
