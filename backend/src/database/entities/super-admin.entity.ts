
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Users } from './users.entity.js';

@Entity({ name: 'super_admin' })
export class SuperAdmin {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'BY DEFAULT',
  })
  id: string;

  @Column({ type: 'bigint', unique: true })
  user_id: string;

  @Column({
    type: 'varchar',
    nullable: true,
    default: 'Super Administrator',
  })
  jabatan: string | null;

  @Column({ type: 'text', nullable: true })
  keterangan: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @OneToOne(() => Users, (user) => user.superAdmin)
  @JoinColumn({ name: 'user_id' })
  user: Relation<Users>;
}
