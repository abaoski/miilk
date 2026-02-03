import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserController } from './setup-user.controller';
import { SetupUserService } from './setup-user.service';

describe('SetupUserController', () => {
  let controller: SetupUserController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SetupUserController],
      providers: [SetupUserService],
    }).compile();

    controller = module.get<SetupUserController>(SetupUserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
