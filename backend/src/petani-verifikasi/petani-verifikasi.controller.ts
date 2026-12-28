
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';

import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';

import { PetaniVerifikasiService } from './petani-verifikasi.service.js';
import { CreatePetaniVerifikasiDto } from './dto/create-petani-verifikasi.dto.js';
import { VerifikasiPetaniDto } from './dto/verifikasi-petani.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { relative } from 'node:path';

const allowedMimeTypes: Record<string, string[]> = {
  ktp: ['image/jpeg', 'image/png', 'application/pdf'],
  selfie: ['image/jpeg', 'image/png', 'image/webp'],
  lahan: ['image/jpeg', 'image/png', 'application/pdf'],
  npwp: ['image/jpeg', 'image/png', 'application/pdf'],
};

@Controller('petani-verifikasi')
export class PetaniVerifikasiController {
  constructor(
    private readonly petaniVerifikasiService: PetaniVerifikasiService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  findAll() {
    return this.petaniVerifikasiService.findAll();
  }

  @Get('menunggu')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  findPending() {
    return this.petaniVerifikasiService.findPending();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  findOne(@Param('id') id: string) {
    return this.petaniVerifikasiService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('petani')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'ktp', maxCount: 1 },
        { name: 'selfie', maxCount: 1 },
        { name: 'lahan', maxCount: 1 },
        { name: 'npwp', maxCount: 1 },
      ],
      {
        storage: diskStorage({
          destination: (req, file, callback) => {
            const folder = join(
              process.cwd(),
              'storage',
              'verifikasi',
              file.fieldname,
            );

            mkdirSync(folder, { recursive: true });
            callback(null, folder);
          },
          filename: (req, file, callback) => {
            const extension = extname(file.originalname).toLowerCase();
            callback(null, `${randomUUID()}${extension}`);
          },
        }),
        limits: {
          fileSize: 5 * 1024 * 1024,
          files: 4,
        },
        fileFilter: (req, file, callback) => {
          const allowed = allowedMimeTypes[file.fieldname];

          if (!allowed || !allowed.includes(file.mimetype)) {
            return callback(
              new BadRequestException(
                `Format file ${file.fieldname} tidak diizinkan`,
              ),
              false,
            );
          }

          callback(null, true);
        },
      },
    ),
  )
  async create(
    @Req() req: any,
    @Body() data: CreatePetaniVerifikasiDto,
    @UploadedFiles()
    files: {
      ktp?: Express.Multer.File[];
      selfie?: Express.Multer.File[];
      lahan?: Express.Multer.File[];
      npwp?: Express.Multer.File[];
    },
  ) {
    if (!files?.ktp?.[0] || !files?.selfie?.[0] || !files?.lahan?.[0]) {
      throw new BadRequestException(
        'Dokumen KTP, selfie, dan bukti lahan wajib diunggah',
      );
    }

return this.petaniVerifikasiService.create(req.user.sub, data, {
  ktp_file_path: relative(process.cwd(), files.ktp[0].path),
  selfie_file_path: relative(process.cwd(), files.selfie[0].path),
  lahan_file_path: relative(process.cwd(), files.lahan[0].path),
  npwp_file_path: files.npwp?.[0]
    ? relative(process.cwd(), files.npwp[0].path)
    : null,
});
  }

  @Patch(':id/setujui')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  setujui(
    @Param('id') id: string,
    @Req() req: any,
    @Body() data: VerifikasiPetaniDto,
  ) {
    return this.petaniVerifikasiService.prosesVerifikasi(
      id,
      req.user.sub,
      'terverifikasi',
      data.catatan,
    );
  }

  @Patch(':id/tolak')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  tolak(
    @Param('id') id: string,
    @Req() req: any,
    @Body() data: VerifikasiPetaniDto,
  ) {
    return this.petaniVerifikasiService.prosesVerifikasi(
      id,
      req.user.sub,
      'ditolak',
      data.catatan,
    );
  }
}
