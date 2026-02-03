import { CommonEntity } from 'src/_library/entity/common-entity.abstract';
import { Column, Entity } from 'typeorm';

@Entity('setup_user_forms')
export class SetupUserForm extends CommonEntity {
  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  sequence: number;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  parent_form: string;

  @Column({ nullable: true })
  form: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  route: string;
}
