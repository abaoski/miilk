import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CreateSetupUserDto } from './dto/create-setup-user.dto';
import { UpdateSetupUserDto } from './dto/update-setup-user.dto';
import { SetupUser } from './entities/setup-user.entity'; // Ensure this entity exists
import { ModuleSequencer } from 'src/_function/sequencer.function';
import { encodePassword } from 'src/_library/utils/bcrypt';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';

@Injectable()
export class SetupUserService {
  private repository: Repository<SetupUser>;

  constructor(
    private datasource: DataSource,
    private seq_provider: SequencerService,
  ) {
    this.repository = this.datasource.getRepository(SetupUser);
  }

  async create(createSetupUserDto: CreateSetupUserDto) {
    const password = encodePassword(createSetupUserDto.password);
    const runner = this.datasource.createQueryRunner();

    try {
      await runner.connect();
      await runner.startTransaction();

      const seq_data = await ModuleSequencer(runner, this.seq_provider, {
        module: 'SETUP',
        module_type: 'USER',
      });
      if (seq_data) {
        const seq_id = seq_data.id;
        let seq = seq_data.sequence;

        createSetupUserDto.user_sequence = seq;
        createSetupUserDto.sequence = seq;
        if (!createSetupUserDto.code) {
          createSetupUserDto.code = seq.toString().padStart(6, '0');
        }

        ++seq;

        await this.seq_provider.updateByQueryRunner(runner, seq_id, {
          sequence: seq,
        });
      }

      const partial_model = this.repository.create({
        ...createSetupUserDto,
        password,
      });
      const model = this.repository.create(partial_model);
      await this.repository.save(model);

      await runner.commitTransaction();
      return model;
    } catch (err) {
      await runner.rollbackTransaction();
      throw err;
    } finally {
      await runner.release();
    }
  }

  async findAll() {
    return await this.repository.find({ order: { created_at: 'DESC' } });
  }

  async findByQuery(query: any) {
    const { code, name, username, user } = query;

    return await this.repository.find({
      relations: {
        userrole: true,
      },
      where: {
        code: code ? code : undefined,
        name: name ? name : undefined,
        username: username ? username : undefined,
        id: user ? user : undefined,
      },
    });
  }

  async findOne(id: string) {
    return await this.repository.findOne({
      where: { id: id },
      relations: [
        'userrole',
        'userrole.userroleform',
        'userrole.userroleform.userform',
      ],
    });
  }

  async findOneByUsername(username: string) {
    return await this.repository.findOne({
      where: {
        username: username,
      },
    });
  }

  async postNewPassword(body: any) {
    const { id, password } = body;

    const _newpassword = encodePassword(password);

    const data = await this.repository.update(id, {
      password: _newpassword,
    });
    return data;
  }

  async update(id: string, updateSetupUserDto: UpdateSetupUserDto) {
    return await this.repository.update(id, { ...updateSetupUserDto });
  }

  async remove(id: string) {
    const response = await this.findOne(id);
    return response ? await this.repository.remove(response) : null;
  }
}
