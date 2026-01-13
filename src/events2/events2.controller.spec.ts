import { Test, TestingModule } from '@nestjs/testing';
import { Events2Controller } from './events2.controller';

describe('Events2Controller', () => {
  let controller: Events2Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [Events2Controller],
    }).compile();

    controller = module.get<Events2Controller>(Events2Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
