import { Test, TestingModule } from '@nestjs/testing';
import { SetupUserService } from './setup-user.service';

describe('SetupUserService', () => {
  let service: SetupUserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SetupUserService],
    }).compile();

    service = module.get<SetupUserService>(SetupUserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
