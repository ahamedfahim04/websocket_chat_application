import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class SetUsernameDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(20)
  username: string;
}
