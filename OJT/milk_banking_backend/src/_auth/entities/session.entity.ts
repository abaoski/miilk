import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { SetupUser } from '../../setup-user/entities/setup-user.entity';

@Entity('session')
export class Session {
  @PrimaryColumn()
  id: string;

  @Column()
  expiresAt: Date;

  @Column()
  token: string;

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @Column()
  userId: string;

  @ManyToOne(() => SetupUser)
  @JoinColumn({ name: 'userId' })
  user: SetupUser;
}
