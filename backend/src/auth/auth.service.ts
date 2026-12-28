
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';

import { Users } from '../database/entities/users.entity.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
    private readonly jwtService: JwtService,
  ) {}


async login(data: LoginDto) {
  const user = await this.usersRepository.findOne({
    where: { email: data.email },
    select: {
      id: true,
      nama: true,
      email: true,
      password_hash: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    throw new UnauthorizedException('Email atau password salah');
  }

  const passwordValid = await bcrypt.compare(
    data.password,
    user.password_hash,
  );

  if (!passwordValid) {
    throw new UnauthorizedException('Email atau password salah');
  }

  if (user.status !== 'active') {
    throw new UnauthorizedException('Akun tidak aktif');
  }

  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  const token = await this.jwtService.signAsync(payload);

  return {
    message: 'Login berhasil',
    access_token: token,
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    },
  };
}


  async register(data: RegisterDto) {
    const emailAda = await this.usersRepository.findOne({
      where: { email: data.email },
    });

    if (emailAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = this.usersRepository.create({
      nama: data.nama,
      email: data.email,
      password_hash: passwordHash,
      no_hp: data.no_hp ?? null,
      role: 'petani',
      status: 'active',
    });

    const userBaru = await this.usersRepository.save(user);

    return {
      message: 'Registrasi petani berhasil',
      data: {
        id: userBaru.id,
        nama: userBaru.nama,
        email: userBaru.email,
        no_hp: userBaru.no_hp,
        role: userBaru.role,
        status: userBaru.status,
        created_at: userBaru.created_at,
      },
    };
  }
}
