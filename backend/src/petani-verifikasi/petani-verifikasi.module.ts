
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PetaniVerifikasi } from '../database/entities/petani-verifikasi.entity.js';
import { Users } from '../database/entities/users.entity.js';

import { PetaniVerifikasiService } from './petani-verifikasi.service.js';
import { PetaniVerifikasiController } from './petani-verifikasi.controller.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PetaniVerifikasi,
      Users,
    ]),
    AuthModule,
  ],
  controllers: [PetaniVerifikasiController],
  providers: [PetaniVerifikasiService],
})
export class PetaniVerifikasiModule {}
