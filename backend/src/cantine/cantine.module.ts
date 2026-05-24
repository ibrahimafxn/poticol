import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CantineMenu, CantineMenuSchema } from './cantine.schema';
import { CantineService } from './cantine.service';
import { CantineController } from './cantine.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CantineMenu.name, schema: CantineMenuSchema },
    ]),
  ],
  providers: [CantineService],
  controllers: [CantineController],
  exports: [CantineService],
})
export class CantineModule {}
