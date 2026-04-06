import {
  IsString,
  IsInt,
  Min,
  Max,
  IsDateString,
  MinLength,
} from 'class-validator';

export class CreatePromoCodeDto {
  @IsString()
  @MinLength(1)
  code: string;

  @IsInt()
  @Min(1)
  @Max(100)
  discount: number;

  @IsInt()
  @Min(1)
  activationLimit: number;

  @IsDateString()
  expiresAt: string;
}
