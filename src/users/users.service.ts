import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);
    return user.save();
  }

  // ✅ NEW UPDATE METHOD
  async update(
    userId: string | Types.ObjectId,
    data: Partial<User>,
  ): Promise<UserDocument> {
    return this.userModel
      .findByIdAndUpdate(userId, data, { new: true })
      .exec();
  }
}
