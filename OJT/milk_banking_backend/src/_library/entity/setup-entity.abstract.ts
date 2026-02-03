import { Column } from 'typeorm';
import { CommonEntity } from './common-entity.abstract';

export abstract class SetupEntity extends CommonEntity {
  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  sequence: number;

  @Column({ nullable: true })
  user_sequence: number;

  @Column({ nullable: true, default: 'Active' })
  status: string;
}
