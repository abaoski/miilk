import { CommonEntity } from 'src/_library/entity/common-entity.abstract';
import { SetupUserForm } from 'src/setup-user-forms/entities/setup-user-form.entity';
import { SetupUserRole } from 'src/setup-user-roles/entities/setup-user-role.entity';
import { Entity, ManyToOne } from 'typeorm';

@Entity('setup_user_roles_forms')
export class SetupUserRolesForm extends CommonEntity {
  @ManyToOne(() => SetupUserRole, (e) => e.id, { onDelete: 'CASCADE' })
  userrole: SetupUserRole;

  @ManyToOne(() => SetupUserForm, (e) => e.id)
  userform: SetupUserForm;
}
