import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class VerifikasiPetaniDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}