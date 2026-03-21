import { IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SendMessageDto {
  @IsMongoId()
  ecoleId: string;

  @IsMongoId()
  destinataireId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  sujet: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  corps: string;
}
