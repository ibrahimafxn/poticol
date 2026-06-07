import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { RequestUser } from '../auth/interfaces/auth-request.interface';
import { PushService } from './push.service';
import {
  RegisterWebPushSubscriptionDto,
  UnregisterWebPushSubscriptionDto,
} from './dto/web-push-subscription.dto';

interface AuthenticatedRequest {
  user: RequestUser;
}

@Controller(['api/v1/push', 'api/v2/push'])
export class PushController {
  constructor(private readonly push: PushService) {}

  @Get('vapid-public-key')
  publicKey() {
    return this.push.capabilities();
  }

  @UseGuards(JwtAuthGuard)
  @Get('subscriptions/me')
  listMine(@Req() req: AuthenticatedRequest) {
    return this.push.listForUser(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('subscriptions')
  register(
    @Req() req: AuthenticatedRequest,
    @Body() dto: RegisterWebPushSubscriptionDto,
  ) {
    return this.push.register(req.user.userId, req.user.ecoleId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('subscriptions')
  unregister(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UnregisterWebPushSubscriptionDto,
  ) {
    return this.push.unregister(req.user.userId, dto);
  }
}
