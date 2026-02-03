import { Injectable } from '@nestjs/common';
import { CreateSetupUserFormDto } from './dto/create-setup-user-form.dto';
import { UpdateSetupUserFormDto } from './dto/update-setup-user-form.dto';
import { DataSource, In, Not, Repository } from 'typeorm';
import { SetupUserForm } from './entities/setup-user-form.entity';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';
import { ModuleSequencer } from 'src/_function/sequencer.function';

@Injectable()
export class SetupUserFormsService {
  private repository: Repository<SetupUserForm>;

  constructor(
    private datasource: DataSource,
    private seq_provider: SequencerService,
  ) {
    this.repository = this.datasource.getRepository(SetupUserForm);
  }
  async create(createSetupUserFormDto: CreateSetupUserFormDto) {
    let response: SetupUserForm;
    const runner = this.datasource.createQueryRunner();

    try {
      await runner.connect();
      await runner.startTransaction();

      const seq_data = await ModuleSequencer(runner, this.seq_provider, {
        module: 'SETUP',
        module_type: 'UFORM',
      });

      if (seq_data) {
        const seq_id = seq_data.id;
        let seq = seq_data.sequence;

        createSetupUserFormDto.code = seq.toString().padStart(6, '0');
        createSetupUserFormDto.sequence = seq;

        ++seq;

        await this.seq_provider.updateByQueryRunner(runner, seq_id, {
          sequence: seq,
        });
      }

      const model = runner.manager.create(
        SetupUserForm,
        createSetupUserFormDto,
      );
      response = await runner.manager.save(SetupUserForm, model);

      await runner.commitTransaction();
    } catch (err) {
      await runner.rollbackTransaction();
      throw err;
    } finally {
      await runner.release();
    }

    return response;
  }

  async findAll() {
    return await this.repository.find({
      order: {
        parent_form: 'ASC',
      },
    });
  }

  async findByQuery(query: any) {
    const { current_forms } = query;
    return await this.repository.find({
      where: {
        id: current_forms
          ? current_forms instanceof Array
            ? Not(In([current_forms]))
            : Not(current_forms)
          : undefined,
      },
      order: {
        parent_form: 'ASC',
      },
    });
  }

  async findOne(id: string) {
    return await this.repository.findOne({ where: { id: id } });
  }

  async update(id: string, updateSetupUserFormDto: UpdateSetupUserFormDto) {
    return await this.repository.update(id, { ...updateSetupUserFormDto });
  }

  async remove(id: string) {
    const response = await this.findOne(id);
    return await this.repository.remove(response!);
  }
}
