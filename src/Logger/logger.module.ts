import { Module, Global } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { LoggerService } from "./logger.service";
import { Log, LogSchema } from "./schemas/logger.schema";
import { LoggerController } from "./logger.controller";

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Log.name, schema: LogSchema },    
    ]),
  ],
    providers: [LoggerService],
  controllers: [LoggerController],
  exports: [LoggerService],
})
export class LoggerModule {}
