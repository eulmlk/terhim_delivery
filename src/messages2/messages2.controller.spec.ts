import { Test, TestingModule } from '@nestjs/testing';
import { Messages2Controller } from './messages2.controller';

describe('Messages2Controller', () => {
  let controller: Messages2Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [Messages2Controller],
    }).compile();

    controller = module.get<Messages2Controller>(Messages2Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
