import { SetupEntity } from 'src/_library/entity/setup-entity.abstract';
import { Transaction } from 'src/_library/transaction/entities/transaction.entity';
import { SetupUserRole } from 'src/setup-user-roles/entities/setup-user-role.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';

@Entity('setup_user')
export class SetupUser extends SetupEntity {
  @Column()
  username: string;

  @Column()
  password: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', nullable: true })
  phoneNumber: string | null;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ default: false })
  isPhoneVerified: boolean;

  @Column({ type: 'varchar', nullable: true })
  verificationCode: string | null;

  @Column({ type: 'datetime', nullable: true })
  verificationExpiresAt: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  middleInitial: string;

  @Column({ nullable: true })
  age: string;

  @Column({ nullable: true })
  sex: string;

  @Column({ nullable: true, type: 'date' })
  dateOfBirth: Date;

  @Column({ nullable: true })
  completeAddress: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  province: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  barangay: string;

  @Column({ nullable: true })
  postalCode: string;

  // guest / user
  @Column({ nullable: true, default: 0 })
  type: number;

  // user / administrator
  @Column({ nullable: true })
  role: string;

  @Column({ nullable: true })
  image: string;

  // encoder / checker / approving
  @Column({ nullable: true, default: 0 })
  level: number;

  @ManyToOne(() => SetupUserRole, (e) => e.id, { nullable: true })
  userrole: SetupUserRole;
}
