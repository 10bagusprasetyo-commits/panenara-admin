
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Users } from './users.entity.js';

@Entity({ name: 'petani_verifikasi' })
export class PetaniVerifikasi {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ type: 'bigint', unique: true })
  user_id: string;

  @Column({ type: 'text' })
  alamat: string;

  @Column({ type: 'varchar' })
  ktp_file_path: string;

  @Column({ type: 'varchar' })
  selfie_file_path: string;

  @Column({ type: 'varchar' })
  lahan_file_path: string;

  @Column({
    type: 'varchar',
    default: 'menunggu',
  })
  status: string;

  @Column({
  name: 'npwp_file_path',
  type: 'varchar',
  nullable: true,
})
npwp_file_path: string | null;

  @Column({ type: 'bigint', nullable: true })
  verifikasi_by: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  verifikasi_at: Date | null;

  @Column({ type: 'text', nullable: true })
  catatan: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @OneToOne(() => Users, (user) => user.petaniVerifikasi)
  @JoinColumn({ name: 'user_id' })
  user: Relation<Users>;

  @ManyToOne(() => Users)
  @JoinColumn({ name: 'verifikasi_by' })
  petugasVerifikasi: Relation<Users>;
}
