
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Admin } from './admin.entity.js';
import { SuperAdmin } from './super-admin.entity.js';
import { PetaniVerifikasi } from './petani-verifikasi.entity.js';
@Entity({ name: 'users' })
export class Users {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  nama: string;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
    select: false,
  })
  password_hash: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  no_hp: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  role: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'active',
  })
  status: string;

  @Column({
  name: 'status_verifikasi',
  type: 'varchar',
  length: 30,
  default: 'belum_verifikasi',
})
status_verifikasi: string;

  @Column({
    type: 'integer',
    default: 50,
  })
  credit_score: number;

  @Column({
    type: 'numeric',
    nullable: true,
  })
  rating_avg: string | null;

  @Column({
    type: 'integer',
    default: 0,
  })
  rating_count: number;

  @OneToOne(() => Admin, (admin) => admin.user)
admin: Relation<Admin>;

@OneToOne(() => SuperAdmin, (superAdmin) => superAdmin.user)
superAdmin: Relation<SuperAdmin>;

@OneToOne(
  () => PetaniVerifikasi,
  (verifikasi) => verifikasi.user,
)
petaniVerifikasi: Relation<PetaniVerifikasi>;

  @CreateDateColumn({
    type: 'timestamptz',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
  })
  updated_at: Date;
}
