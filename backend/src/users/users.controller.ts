
import { Controller, Get } from '@nestjs/common';
import { UsersService } from './users.service.js';

@Controller('api/users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Get()
  async findAll() {
    const users = await this.usersService.findAll();

    return {
      status: 'success',
      message: 'Data pengguna berhasil diambil',
      data: users,
    };
  }
}

