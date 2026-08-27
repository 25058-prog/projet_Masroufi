import { IsString, Matches, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(3)
  identifier!: string;

  @Matches(/^\d{4}$/, { message: 'password must be exactly 4 digits' })
  password!: string;
}
