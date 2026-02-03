import { QuerySequencerDto } from 'src/_library/sequencer/dto/query-sequencer.dto';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';
import { QueryRunner } from 'typeorm';

export async function GlobalTRXSequencer(
  runner: QueryRunner,
  provider: SequencerService,
) {
  const gseq_params = <QuerySequencerDto>{
    module: 'TRX',
    module_type: 'SEQ',
  };

  return provider.findByQueryRunner(runner, gseq_params);
}

export async function GlobalSTPSequencer(
  runner: QueryRunner,
  provider: SequencerService,
) {
  const gseq_params = <QuerySequencerDto>{
    module: 'STP',
    module_type: 'SEQ',
  };

  return provider.findByQueryRunner(runner, gseq_params);
}

export function ModuleSequencer(
  runner: QueryRunner,
  provider: SequencerService,
  query: QuerySequencerDto,
) {
  return provider.findByQueryRunner(runner, query);
}
