import { CommonEntity } from 'src/_library/entity/common-entity.abstract';
import { Column, Entity } from 'typeorm';

@Entity('sequencer')
export class Sequencer extends CommonEntity {
  @Column({ default: 1 })
  sequence: number;

  @Column({ default: 1 })
  g_sequence: number;

  @Column()
  module: string;

  @Column()
  module_type: string;
}
