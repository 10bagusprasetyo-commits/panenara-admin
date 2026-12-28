
import {
  IsNotEmpty,
  IsString,
  IsOptional,
} from 'class-validator';

export class CreatePetaniVerifikasiDto {
  @IsNotEmpty()
  @IsString()
  alamat: string;

  @IsNotEmpty()
  @IsString()
  ktp_file_path: string;

  @IsNotEmpty()
  @IsString()
  selfie_file_path: string;

  @IsNotEmpty()
  @IsString()
  lahan_file_path: string;

  @IsOptional()
  @IsString()
  npwp_file_path?: string;
}
