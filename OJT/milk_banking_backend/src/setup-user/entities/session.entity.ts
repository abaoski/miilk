import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { SetupUser } from './setup-user.entity';

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SetupUser, { onDelete: 'CASCADE' })
  user: SetupUser;

  @Column()
  refreshTokenHash: string;

  @Column({ nullable: true })
  device: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ type: 'datetime' })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
