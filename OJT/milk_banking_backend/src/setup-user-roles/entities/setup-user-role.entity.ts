import { CommonEntity } from 'src/_library/entity/common-entity.abstract';
import { SetupUserRolesForm } from 'src/setup-user-roles-forms/entities/setup-user-roles-form.entity';
import { SetupUser } from 'src/setup-user/entities/setup-user.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity('setup_user_roles')
export class SetupUserRole extends CommonEntity {
  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  sequence: number;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => SetupUser, (e) => e.userrole)
  user: SetupUser;

  @OneToMany(() => SetupUserRolesForm, (e) => e.userrole, {
    onDelete: 'CASCADE',
  })
  userroleform: SetupUserRolesForm[];
}
