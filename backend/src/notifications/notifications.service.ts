import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification, NotificationDocument, TypeNotification } from './notification.schema';

const TTL_90J = 90 * 24 * 3600 * 1000;

export interface CreateNotifDto {
  ecoleId: string;
  destinataireId: string;
  type: TypeNotification;
  titre: string;
  corps: string;
  ressourceId?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notifModel: Model<NotificationDocument>,
  ) {}

  async create(dto: CreateNotifDto) {
    return this.notifModel.create({
      ecoleId:        new Types.ObjectId(dto.ecoleId),
      destinataireId: new Types.ObjectId(dto.destinataireId),
      type:           dto.type,
      titre:          dto.titre,
      corps:          dto.corps,
      ressourceId:    dto.ressourceId ? new Types.ObjectId(dto.ressourceId) : null,
      lue:            false,
      expireAt:       new Date(Date.now() + TTL_90J),
    });
  }

  async findByUser(ecoleId: string, userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const filter = {
      ecoleId:        new Types.ObjectId(ecoleId),
      destinataireId: new Types.ObjectId(userId),
    };
    const [items, total] = await Promise.all([
      this.notifModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
      this.notifModel.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async countUnread(ecoleId: string, userId: string) {
    const count = await this.notifModel.countDocuments({
      ecoleId:        new Types.ObjectId(ecoleId),
      destinataireId: new Types.ObjectId(userId),
      lue:            false,
    }).exec();
    return { nonLues: count };
  }

  async markAsRead(id: string) {
    await this.notifModel.findByIdAndUpdate(id, { lue: true }).exec();
    return { message: 'Notification marquée comme lue' };
  }

  async markAllAsRead(ecoleId: string, userId: string) {
    const result = await this.notifModel.updateMany(
      {
        ecoleId:        new Types.ObjectId(ecoleId),
        destinataireId: new Types.ObjectId(userId),
        lue:            false,
      },
      { lue: true },
    );
    return { updated: result.modifiedCount };
  }
}
