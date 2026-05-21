import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './message.schema';
import { User, UserDocument } from '../auth/user.schema';
import { SendMessageDto } from './dto/send-message.dto';
import { CryptoService } from '../crypto/crypto.service';
import { MessagesGateway } from './messages.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { PrioriteNotification, TypeNotification } from '../notifications/notification.schema';

const TTL_AN = 365 * 24 * 3600 * 1000; // 1 an en ms

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(User.name)    private userModel:    Model<UserDocument>,
    private crypto: CryptoService,
    @Inject(forwardRef(() => MessagesGateway)) private gateway: MessagesGateway,
    private notifService: NotificationsService,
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
    const decrypted = items.map((m) => this.decrypt(m));
    const userMap = await this.resolveUsers([...new Set(decrypted.map((m) => m.expediteurId?.toString()))]);
    return {
      items: decrypted.map((m) => ({
        ...m,
        expediteurEmail: userMap.get(m.expediteurId?.toString())?.email,
        expediteurRole:  userMap.get(m.expediteurId?.toString())?.role,
      })),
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
    const decrypted = items.map((m) => this.decrypt(m));
    const userMap = await this.resolveUsers([...new Set(decrypted.map((m) => m.destinataireId?.toString()))]);
    return {
      items: decrypted.map((m) => ({
        ...m,
        destinataireEmail: userMap.get(m.destinataireId?.toString())?.email,
        destinataireRole:  userMap.get(m.destinataireId?.toString())?.role,
      })),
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
    const decrypted = this.decrypt(msg.toObject());
    // Notification temps réel (WebSocket)
    this.gateway.notifyNewMessage(dto.destinataireId, decrypted);
    // Notification persistante
    this.notifService.create({
      ecoleId:        dto.ecoleId,
      destinataireId: dto.destinataireId,
      type:           TypeNotification.NOUVEAU_MESSAGE,
      priorite:       PrioriteNotification.NORMALE,
      titre:          'Nouveau message',
      corps:          dto.sujet ?? 'Vous avez reçu un nouveau message.',
      ressourceId:    msg._id.toString(),
      dedupeKey:      `message:${msg._id.toString()}`,
    }).catch(() => {});
    return decrypted;
  }

  async markAsRead(id: string, userId: string) {
    const msg = await this.messageModel.findById(id).exec();
    if (!msg) throw new NotFoundException('Message introuvable');
    if (!msg.destinataireId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException('Accès refusé');
    }
    msg.lu = true;
    await msg.save();
    // Notification temps réel à l'expéditeur
    this.gateway.notifyMessageRead(msg.expediteurId.toString(), id);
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

  private async resolveUsers(ids: (string | undefined)[]) {
    const validIds = ids.filter(Boolean) as string[];
    if (!validIds.length) return new Map<string, { email: string; role: string }>();
    const users = await this.userModel
      .find({ _id: { $in: validIds.map((id) => new Types.ObjectId(id)) } })
      .select('email roles')
      .lean()
      .exec();
    const roleLabels: Record<string, string> = {
      ADMIN: 'Administrateur', DIRECTEUR: 'Directeur',
      ENSEIGNANT: 'Enseignant', PARENT: 'Parent', ATSEM: 'ATSEM',
    };
    const map = new Map<string, { email: string; role: string }>();
    for (const u of users) {
      const roles = (u.roles ?? []) as string[];
      const primaryRole = ['ADMIN','DIRECTEUR','ENSEIGNANT','ATSEM','PARENT'].find((r) => roles.includes(r)) ?? roles[0] ?? '';
      map.set(u._id.toString(), { email: u.email, role: roleLabels[primaryRole] ?? primaryRole });
    }
    return map;
  }

  private decrypt(msg: unknown) {
    const m = msg as Record<string, unknown> & { expediteurId: Types.ObjectId; destinataireId: Types.ObjectId };
    return {
      ...m,
      corps: this.crypto.decryptIfPresent(m.corps as string) ?? '',
    };
  }
}
