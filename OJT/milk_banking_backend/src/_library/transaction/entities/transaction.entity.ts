import { CommonEntity } from 'src/_library/entity/common-entity.abstract';
import { SetupUser } from 'src/setup-user/entities/setup-user.entity';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity('common_transaction')
export class Transaction extends CommonEntity {
  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  sequence: number;

  @Column({ nullable: true })
  module: string;

  @Column({ nullable: true })
  module_type: string;

  @Column({ nullable: true })
  status: string;

  @ManyToOne(() => SetupUser, (e) => e.id, { eager: true, nullable: true })
  prepared_by: SetupUser;

  @ManyToOne(() => SetupUser, (e) => e.id, { eager: true, nullable: true })
  checked_by: SetupUser;

  @ManyToOne(() => SetupUser, (e) => e.id, { eager: true, nullable: true })
  approved_by: SetupUser;
}
