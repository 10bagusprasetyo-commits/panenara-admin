
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Users } from './users.entity.js';

@Entity({ name: 'admin' })
export class Admin {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'BY DEFAULT',
  })
  id: string;

  @Column({ type: 'bigint', unique: true })
  user_id: string;

  @Column({ type: 'bigint', nullable: true })
  created_by: string | null;

  @Column({
    type: 'varchar',
    nullable: true,
    default: 'Administrator',
  })
  jabatan: string | null;

  @Column({ type: 'varchar', nullable: true })
  wilayah_tugas: string | null;

  @Column({ type: 'text', nullable: true })
  keterangan: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

@OneToOne(() => Users, (user) => user.admin)
@JoinColumn({ name: 'user_id' })
user: Relation<Users>;

@ManyToOne(() => Users)
@JoinColumn({ name: 'created_by' })
pembuat: Relation<Users>;
}
