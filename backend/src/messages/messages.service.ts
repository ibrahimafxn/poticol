import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './message.schema';
import { SendMessageDto } from './dto/send-message.dto';
import { CryptoService } from '../crypto/crypto.service';

const TTL_AN = 365 * 24 * 3600 * 1000; // 1 an en ms

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    private crypto: CryptoService,
  ) {}

  async findInbox(ecoleId: string, userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const filter = {
      ecoleId:         new Types.ObjectId(ecoleId),
      destinataireId:  new Types.ObjectId(userId),
    };
    const [items, total] = await Promise.all([
      this.messageModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
      this.messageModel.countDocuments(filter),
    ]);
    return {
      items: items.map((m) => this.decrypt(m)),
      total,
      page,
      limit,
    };
  }

  async findSent(ecoleId: string, userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const filter = {
      ecoleId:        new Types.ObjectId(ecoleId),
      expediteurId:   new Types.ObjectId(userId),
    };
    const [items, total] = await Promise.all([
      this.messageModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
      this.messageModel.countDocuments(filter),
    ]);
    return {
      items: items.map((m) => this.decrypt(m)),
      total,
      page,
      limit,
    };
  }

  async findById(id: string, userId: string) {
    const msg = await this.messageModel.findById(id).lean().exec();
    if (!msg) throw new NotFoundException('Message introuvable');
    const uid = new Types.ObjectId(userId);
    if (!msg.destinataireId.equals(uid) && !msg.expediteurId.equals(uid)) {
      throw new ForbiddenException('Accès refusé');
    }
    return this.decrypt(msg);
  }

  async send(dto: SendMessageDto, expediteurId: string) {
    const corpsChiffre = this.crypto.encrypt(dto.corps);
    const msg = await this.messageModel.create({
      ecoleId:        new Types.ObjectId(dto.ecoleId),
      expediteurId:   new Types.ObjectId(expediteurId),
      destinataireId: new Types.ObjectId(dto.destinataireId),
      sujet:          dto.sujet,
      corps:          corpsChiffre,
      lu:             false,
      expireAt:       new Date(Date.now() + TTL_AN),
    });
    return this.decrypt(msg.toObject());
  }

  async markAsRead(id: string, userId: string) {
    const msg = await this.messageModel.findById(id).exec();
    if (!msg) throw new NotFoundException('Message introuvable');
    if (!msg.destinataireId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException('Accès refusé');
    }
    msg.lu = true;
    await msg.save();
    return { message: 'Message marqué comme lu' };
  }

  async delete(id: string, userId: string) {
    const msg = await this.messageModel.findById(id).lean().exec();
    if (!msg) throw new NotFoundException('Message introuvable');
    const uid = new Types.ObjectId(userId);
    if (!msg.destinataireId.equals(uid) && !msg.expediteurId.equals(uid)) {
      throw new ForbiddenException('Accès refusé');
    }
    await this.messageModel.findByIdAndDelete(id).exec();
    return { message: 'Message supprimé' };
  }

  async countUnread(ecoleId: string, userId: string) {
    const count = await this.messageModel.countDocuments({
      ecoleId:        new Types.ObjectId(ecoleId),
      destinataireId: new Types.ObjectId(userId),
      lu:             false,
    }).exec();
    return { nonLus: count };
  }

  private decrypt(msg: unknown) {
    const m = msg as Record<string, unknown>;
    return {
      ...m,
      corps: this.crypto.decryptIfPresent(m.corps as string) ?? '',
    };
  }
}
