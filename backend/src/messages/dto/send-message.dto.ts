import {
  ArrayMaxSize,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SendMessageDto {
  @IsMongoId()
  ecoleId: string;

  @IsMongoId()
  @IsOptional()
  destinataireId: string;

  @IsArray()
  @ArrayMaxSize(20)
  @IsMongoId({ each: true })
  @IsOptional()
  destinataireIds?: string[];

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  sujet: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  corps: string;
}

export class SendVoiceMessageDto extends SendMessageDto {
  @IsString()
  @IsOptional()
  audioDurationSeconds?: string;
}
