import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  password: string;

  @IsOptional()
  @IsIn(['ministere', 'ecole'])
  portal?: 'ministere' | 'ecole';

  @IsOptional()
  @IsString()
  schoolId?: string;

  @IsOptional()
  @IsIn(['institution', 'family'])
  audience?: 'institution' | 'family';
}
