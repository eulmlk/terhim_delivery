import { Module } from '@nestjs/common';
import { Events2Controller } from './events2.controller';

@Module({
  controllers: [Events2Controller]
})
export class Events2Module {}
