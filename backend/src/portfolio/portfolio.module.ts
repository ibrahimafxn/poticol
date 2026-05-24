import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';
import { PortfolioItem, PortfolioItemSchema } from './portfolio-item.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { UploadModule } from '../upload/upload.module';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PortfolioItem.name, schema: PortfolioItemSchema },
      { name: Eleve.name,         schema: EleveSchema },
    ]),
    UploadModule,
    SectionsModule,
  ],
  providers: [PortfolioService],
  controllers: [PortfolioController],
})
export class PortfolioModule {}
