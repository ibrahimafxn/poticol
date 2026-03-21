import { IsEmail, IsString, MinLength, IsArray, IsEnum, IsNotEmpty } from 'class-validator';
import { Role } from '../../common/enums/roles.enum';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsArray()
  @IsEnum(Role, { each: true })
  roles: Role[];

  @IsString()
  @IsNotEmpty()
  ecoleId: string;
}
