import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { SetupUser } from '../../setup-user/entities/setup-user.entity';

@Entity('account')
export class Account {
  @PrimaryColumn()
  id: string;

  @Column()
  accountId: string;

  @Column()
  providerId: string;

  @Column()
  userId: string;

  @ManyToOne(() => SetupUser)
  @JoinColumn({ name: 'userId' })
  user: SetupUser;

  @Column({ nullable: true })
  accessToken: string;

  @Column({ nullable: true })
  refreshToken: string;

  @Column({ nullable: true })
  idToken: string;

  @Column({ nullable: true })
  accessTokenExpiresAt: Date;

  @Column({ nullable: true })
  refreshTokenExpiresAt: Date;

  @Column({ nullable: true })
  scope: string;

  @Column({ nullable: true })
  password: string;

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;
}
