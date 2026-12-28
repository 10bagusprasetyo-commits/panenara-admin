
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { PetaniVerifikasi } from '../database/entities/petani-verifikasi.entity.js';
import { Users } from '../database/entities/users.entity.js';

import { CreatePetaniVerifikasiDto } from './dto/create-petani-verifikasi.dto.js';

@Injectable()
export class PetaniVerifikasiService {
  constructor(
    @InjectRepository(PetaniVerifikasi)
    private readonly petaniVerifikasiRepository: Repository<PetaniVerifikasi>,

    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,

    private readonly dataSource: DataSource,
  ) {}

  // Menampilkan semua pengajuan
  async findAll() {
    return this.petaniVerifikasiRepository.find({
      order: {
        created_at: 'DESC',
      },
    });
  }

  // Menampilkan pengajuan yang menunggu
  async findPending() {
    return this.petaniVerifikasiRepository.find({
      where: {
        status: 'menunggu',
      },
      order: {
        created_at: 'DESC',
      },
    });
  }

  // Menampilkan detail pengajuan
  async findOne(id: string) {
    const pengajuan = await this.petaniVerifikasiRepository.findOne({
      where: { id },
    });

    if (!pengajuan) {
      throw new NotFoundException(
        'Pengajuan verifikasi tidak ditemukan',
      );
    }

    return pengajuan;
  }

  // Petani membuat pengajuan

async create(
  userId: string,
  data: CreatePetaniVerifikasiDto,
  files: {
    ktp_file_path: string;
    selfie_file_path: string;
    lahan_file_path: string;
    npwp_file_path: string | null;
  },
) {
  return this.dataSource.transaction(async (manager) => {
    const petani = await manager.findOne(Users, {
      where: { id: userId },
    });

    if (!petani || petani.role !== 'petani') {
      throw new BadRequestException(
        'Akun petani tidak ditemukan',
      );
    }

    if (
      petani.status_verifikasi === 'terverifikasi' ||
      petani.status_verifikasi === 'menunggu'
    ) {
      throw new BadRequestException(
        'Kamu sudah memiliki pengajuan yang sedang diproses atau sudah terverifikasi',
      );
    }

    const pengajuan = manager.create(PetaniVerifikasi, {
      user_id: userId,
      alamat: data.alamat,
      ktp_file_path: files.ktp_file_path,
      selfie_file_path: files.selfie_file_path,
      lahan_file_path: files.lahan_file_path,
      npwp_file_path: files.npwp_file_path,
      status: 'menunggu',
    });

    petani.status_verifikasi = 'menunggu';

    await manager.save(Users, petani);

    return manager.save(PetaniVerifikasi, pengajuan);
  });
}


  // Admin memproses pengajuan
  async prosesVerifikasi(
    id: string,
    adminId: string,
    status: 'terverifikasi' | 'ditolak',
    catatan?: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const pengajuan = await manager.findOne(
        PetaniVerifikasi,
        {
          where: { id },
          lock: { mode: 'pessimistic_write' },
        },
      );

      if (!pengajuan) {
        throw new NotFoundException(
          'Pengajuan verifikasi tidak ditemukan',
        );
      }

      if (pengajuan.status !== 'menunggu') {
        throw new BadRequestException(
          'Pengajuan ini sudah pernah diproses',
        );
      }

      const petani = await manager.findOne(Users, {
        where: { id: pengajuan.user_id },
      });

      if (!petani) {
        throw new NotFoundException(
          'Akun petani tidak ditemukan',
        );
      }

      if (petani.role !== 'petani') {
        throw new BadRequestException(
          'Akun ini bukan akun petani',
        );
      }

      pengajuan.status = status;
      pengajuan.verifikasi_by = adminId;
      pengajuan.verifikasi_at = new Date();
      pengajuan.catatan = catatan ?? null;

      petani.status_verifikasi = status;

      await manager.save(PetaniVerifikasi, pengajuan);
      await manager.save(Users, petani);

      return {
        message:
          status === 'terverifikasi'
            ? 'Petani berhasil diverifikasi'
            : 'Pengajuan verifikasi petani ditolak',
        pengajuan,
        petani: {
          id: petani.id,
          nama: petani.nama,
          status_verifikasi: petani.status_verifikasi,
        },
      };
    });
  }
}
