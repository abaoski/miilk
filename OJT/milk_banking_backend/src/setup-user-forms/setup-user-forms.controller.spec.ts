import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserFormsController } from './setup-user-forms.controller';
import { SetupUserFormsService } from './setup-user-forms.service';

describe('SetupUserFormsController', () => {
  let controller: SetupUserFormsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SetupUserFormsController],
      providers: [SetupUserFormsService],
    }).compile();

    controller = module.get<SetupUserFormsController>(SetupUserFormsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
