
import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller('api/health')
export class HealthController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get('db')
  async checkDatabase() {
    const result = await this.dataSource.query(`
      SELECT
        current_database() AS database,
        current_schema() AS schema,
        NOW() AS server_time
    `);

    return {
      status: 'success',
      message: 'Koneksi PostgreSQL PANENNARA berhasil!',
      data: result[0],
    };
  }
}
