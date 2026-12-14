import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { AdminPortfolioController, PublicPortfolioController } from './portfolio.controller';
import { PortfolioService } from './portfolio.service';

@Module({
  imports: [UploadsModule],
  controllers: [PublicPortfolioController, AdminPortfolioController],
  providers: [PortfolioService],
})
export class PortfolioModule {}
