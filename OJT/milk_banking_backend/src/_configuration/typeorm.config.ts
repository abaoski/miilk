import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  TypeOrmModuleAsyncOptions,
  TypeOrmModuleOptions,
} from '@nestjs/typeorm';

export default class TypeormConfig {
  static OrmConfig(config: ConfigService): TypeOrmModuleOptions {
    return {
      type: 'mysql',
      host: config.get<string>('DB_HOST'),
      port: Number(config.get<string>('DB_PORT')) || 3306,
      username: config.get<string>('DB_USER'),
      password: config.get<string>('DB_PASSWORD'),
      database: config.get<string>('DB_NAME'),
      entities: ['dist/**/*.entity{.ts,.js}'],
      migrations: ['dist/db/migrations/*.js'],
      synchronize: true,
    };
  }
}

export const TypeormConfigAsync: TypeOrmModuleAsyncOptions = {
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const tconfig = TypeormConfig.OrmConfig(config);
    return tconfig;
  },
};
