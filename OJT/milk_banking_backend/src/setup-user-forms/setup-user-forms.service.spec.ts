import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserFormsService } from './setup-user-forms.service';

describe('SetupUserFormsService', () => {
  let service: SetupUserFormsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SetupUserFormsService],
    }).compile();

    service = module.get<SetupUserFormsService>(SetupUserFormsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
