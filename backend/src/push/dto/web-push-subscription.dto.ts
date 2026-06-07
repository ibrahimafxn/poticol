import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class WebPushKeysDto {
  @IsString()
  @IsNotEmpty()
  p256dh: string;

  @IsString()
  @IsNotEmpty()
  auth: string;
}

export class RegisterWebPushSubscriptionDto {
  @IsUrl({ require_tld: false })
  endpoint: string;

  @ValidateNested()
  @Type(() => WebPushKeysDto)
  keys: WebPushKeysDto;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  deviceLabel?: string;

  @IsOptional()
  @IsIn(['web', 'pwa', 'android-web', 'ios-pwa', 'desktop'])
  platform?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  userAgent?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  permission?: string;
}

export class UnregisterWebPushSubscriptionDto {
  @IsUrl({ require_tld: false })
  endpoint: string;
}
