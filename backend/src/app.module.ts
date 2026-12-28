
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';
import { AdminModule } from './admin/admin.module.js';
import { SuperAdminModule } from './super-admin/super-admin.module.js';
import { PetaniVerifikasiModule } from './petani-verifikasi/petani-verifikasi.module.js';

import { Users } from './database/entities/users.entity.js';
import { Admin } from './database/entities/admin.entity.js';
import { SuperAdmin } from './database/entities/super-admin.entity.js';
import { PetaniVerifikasi } from './database/entities/petani-verifikasi.entity.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: Number(configService.get<string>('DB_PORT', '5432')),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),

        entities: [
          Users,
          Admin,
          SuperAdmin,
          PetaniVerifikasi,
        ],

        autoLoadEntities: true,
        synchronize: false,
        logging: false,
      }),
    }),

    HealthModule,
    UsersModule,
    AdminModule,
    SuperAdminModule,
    PetaniVerifikasiModule,
    AuthModule,
  ],
})
export class AppModule {}
