import { Injectable } from '@nestjs/common';
import { CreateSetupUserRoleDto } from './dto/create-setup-user-role.dto';
import { UpdateSetupUserRoleDto } from './dto/update-setup-user-role.dto';
import { SetupUserRole } from './entities/setup-user-role.entity';
import { DataSource, Repository } from 'typeorm';
import { ModuleSequencer } from 'src/_function/sequencer.function';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';
import { SetupUserRolesForm } from 'src/setup-user-roles-forms/entities/setup-user-roles-form.entity';
import { CreateSetupUserRolesFormDto } from 'src/setup-user-roles-forms/dto/create-setup-user-roles-form.dto';

@Injectable()
export class SetupUserRolesService {
  private repository: Repository<SetupUserRole>;
  private userRoleFormRepository: Repository<SetupUserRolesForm>;

  constructor(
    private datasource: DataSource,
    private seq_provider: SequencerService,
  ) {
    this.repository = this.datasource.getRepository(SetupUserRole);
    this.userRoleFormRepository =
      this.datasource.getRepository(SetupUserRolesForm);
  }

  async create(createSetupUserRoleDto: CreateSetupUserRoleDto) {
    let response: SetupUserRole;
    const runner = this.datasource.createQueryRunner();

    try {
      await runner.connect();
      await runner.startTransaction();

      const seq_data = await ModuleSequencer(runner, this.seq_provider, {
        module: 'SETUP',
        module_type: 'UROLE',
      });

      if (seq_data) {
        const seq_id = seq_data.id;
        let seq = seq_data.sequence;

        createSetupUserRoleDto.code = seq.toString().padStart(6, '0');
        createSetupUserRoleDto.sequence = seq;

        ++seq;

        await this.seq_provider.updateByQueryRunner(runner, seq_id, {
          sequence: seq,
        });
      }

      const model = runner.manager.create(
        SetupUserRole,
        createSetupUserRoleDto,
      );
      response = await runner.manager.save(SetupUserRole, model);

      const _forms = createSetupUserRoleDto.userroleform;
      if (_forms) {
        await Promise.all(
          _forms.map(async (element) => {
            const urfmodel = runner.manager.create(SetupUserRolesForm, element);
            urfmodel.userrole = response;

            await runner.manager.save(SetupUserRolesForm, urfmodel);
          }),
        );
      }

      await runner.commitTransaction();
    } catch (err) {
      await runner.rollbackTransaction();
      throw err;
    } finally {
      await runner.release();
    }

    return response;
  }

  async createUserRoleForm(createdto: CreateSetupUserRolesFormDto) {
    const response = this.userRoleFormRepository.create(createdto);
    return await this.userRoleFormRepository.save(response);
  }

  async findAll() {
    return await this.repository.find({
      order: {
        created_at: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    return await this.repository.findOne({ where: { id: id } });
  }

  async findOneBySequence(seq: number) {
    return await this.repository.findOne({
      where: {
        sequence: seq,
      },
    });
  }

  async findUserRoleFormsByRoleId(id: string) {
    return await this.userRoleFormRepository.findOne({
      relations: {
        userform: true,
      },
      where: {
        userrole: {
          id: id,
        },
      },
      order: {
        userform: {
          code: 'ASC',
        },
      },
    });
  }

  async findOneUserRoleFormById(id: string) {
    return await this.userRoleFormRepository.findOne({
      where: {
        id: id,
      },
    });
  }

  async update(id: string, updateSetupUserRoleDto: UpdateSetupUserRoleDto) {
    return await this.repository.update(id, { ...updateSetupUserRoleDto });
  }

  async remove(id: string) {
    const response = await this.findOne(id);
    return await this.repository.remove(response!);
  }

  async removeUserRoleForm(id: string) {
    const response = await this.findOneUserRoleFormById(id);
    return response ? await this.userRoleFormRepository.remove(response) : null;
  }
}
