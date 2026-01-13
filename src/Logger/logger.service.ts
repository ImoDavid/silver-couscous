import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Log, LogDocument } from './schemas/logger.schema';

interface LogPayload {
  activity?: string;
  userId?: string;
  requestId?: string;
  source?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class LoggerService {
  constructor(
    @InjectModel(Log.name)
    private readonly logModel: Model<LogDocument>,
  ) {}

  private async persist(
    level: Log['level'],
    message: string,
    payload?: LogPayload,
  ) {
    const log = {
      level,
      message,
      ...payload,
    };

    // Persist to MongoDB
    await this.logModel.create(log);

    // // Console output (optional but useful)
    // switch (level) {
    //   case "error":
    //     console.error(log);
    //     break;
    //   case "warn":
    //     console.warn(log);
    //     break;
    //   case "debug":
    //     console.debug(log);
    //     break;
    //   default:
    //     console.log(log);
    // }
  }

  info(message: string, payload?: LogPayload) {
    return this.persist('info', message, payload);
  }

  warn(message: string, payload?: LogPayload) {
    return this.persist('warn', message, payload);
  }

  error(message: string, payload?: LogPayload) {
    return this.persist('error', message, payload);
  }

  debug(message: string, payload?: LogPayload) {
    return this.persist('debug', message, payload);
  }

  async findByUserId(
    userId: string,
    options?: {
      limit?: number;
      page?: number;
      level?: 'info' | 'warn' | 'error' | 'debug';
    },
  ) {
    const { limit = 20, page = 1, level } = options || {};

    const filter: Record<string, any> = { userId };

    if (level) {
      filter.level = level;
    }

      const skip = (page - 1) * limit;
      
      
      const [data, total] = await Promise.all([
          this.logModel
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
          this.logModel.countDocuments(filter),
        ]);
        
    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
