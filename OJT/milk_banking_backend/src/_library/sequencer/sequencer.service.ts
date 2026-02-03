import { Injectable } from '@nestjs/common';
import { CreateSequencerDto } from './dto/create-sequencer.dto';
import { UpdateSequencerDto } from './dto/update-sequencer.dto';
import { DataSource, QueryRunner } from 'typeorm';
import { QuerySequencerDto } from './dto/query-sequencer.dto';
import { Sequencer } from './entities/sequencer.entity';

@Injectable()
export class SequencerService {
  generateSequence(
    runner: QueryRunner,
    arg1: { module: any; module_type: any },
  ) {
    throw new Error('Method not implemented.');
  }
  constructor(private datasource: DataSource) {}
  findAll() {
    return this.datasource.getRepository(Sequencer).find({
      order: {
        created_at: 'DESC',
      },
    });
  }

  findOneById(id: string) {
    return this.datasource.getRepository(Sequencer).find({
      where: {
        id: id,
      },
    });
  }

  findByQuery(query: QuerySequencerDto) {
    const { module, module_type } = query;

    return this.datasource.getRepository(Sequencer).find({
      where: {
        module: module ? module : undefined,
        module_type: module_type ? module_type : undefined,
      },
      select: {
        sequence: true,
      },
    });
  }

  async findByQueryRunner(runner: QueryRunner, query: QuerySequencerDto) {
    const { module, module_type } = query;

    const result = await runner.manager.getRepository(Sequencer).findOne({
      lock: {
        mode: 'pessimistic_write',
      },
      where: {
        module: module ? module : undefined,
        module_type: module_type ? module_type : undefined,
      },
      select: {
        id: true,
        sequence: true,
        g_sequence: true,
      },
    });

    if (result) return result;

    const params = <CreateSequencerDto>{
      // sequence: 1,
      // g_sequence: 1,
      module: module ?? '',
      module_type: module_type ?? '',
    };

    return await this.createByQueryRunner(runner, params);
  }

  async createByQueryRunner(runner: QueryRunner, query: QuerySequencerDto) {
    const { module, module_type } = query;

    const params = <CreateSequencerDto>{
      sequence: 1,
      module: module ?? '',
      module_type: module_type ?? '',
    };

    const model = runner.manager.create(Sequencer, params);
    const data = await runner.manager.save(Sequencer, model);
    return data;
  }

  updateByQueryRunner(
    runner: QueryRunner,
    id: string,
    updatedto: UpdateSequencerDto,
  ) {
    const data = runner.manager.update(Sequencer, id, { ...updatedto });
    return data;
  }
}
