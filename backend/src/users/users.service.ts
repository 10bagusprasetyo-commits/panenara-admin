
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Users } from '../database/entities/users.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
  ) {}

  async findAll() {
    return this.usersRepository.find({
      select: {
        id: true,
        nama: true,
        email: true,
        no_hp: true,
        role: true,
        status: true,
        credit_score: true,
        rating_avg: true,
        rating_count: true,
        created_at: true,
        updated_at: true,
      },
      order: {
        id: 'ASC',
      },
    });
  }
}
