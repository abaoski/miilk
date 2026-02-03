import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserRolesService } from './setup-user-roles.service';

describe('SetupUserRolesService', () => {
  let service: SetupUserRolesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SetupUserRolesService],
    }).compile();

    service = module.get<SetupUserRolesService>(SetupUserRolesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
