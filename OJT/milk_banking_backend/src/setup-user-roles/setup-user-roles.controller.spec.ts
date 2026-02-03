import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserRolesController } from './setup-user-roles.controller';
import { SetupUserRolesService } from './setup-user-roles.service';

describe('SetupUserRolesController', () => {
  let controller: SetupUserRolesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SetupUserRolesController],
      providers: [SetupUserRolesService],
    }).compile();

    controller = module.get<SetupUserRolesController>(SetupUserRolesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
