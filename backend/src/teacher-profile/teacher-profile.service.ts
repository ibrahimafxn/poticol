import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TeacherProfile, TeacherProfileDocument } from './teacher-profile.schema';
import { UpsertTeacherProfileDto } from './dto/upsert-teacher-profile.dto';

@Injectable()
export class TeacherProfileService {
  constructor(
    @InjectModel(TeacherProfile.name)
    private readonly profileModel: Model<TeacherProfileDocument>,
  ) {}

  async upsert(ecoleId: string, dto: UpsertTeacherProfileDto): Promise<TeacherProfileDocument> {
    return this.profileModel.findOneAndUpdate(
      {
        ecoleId:      new Types.ObjectId(ecoleId),
        enseignantId: new Types.ObjectId(dto.enseignantId),
      },
      {
        $set: {
          ecoleId:         new Types.ObjectId(ecoleId),
          enseignantId:    new Types.ObjectId(dto.enseignantId),
          statutEmploi:    dto.statutEmploi,
          diplomes:        dto.diplomes ?? [],
          specialisation:  dto.specialisation ?? null,
          anneeExperience: dto.anneeExperience ?? null,
          dateEmbauche:    dto.dateEmbauche ? new Date(dto.dateEmbauche) : null,
          diplomePrincipal: dto.diplomePrincipal ?? null,
        },
      },
      { upsert: true, returnDocument: 'after', new: true },
    ) as unknown as TeacherProfileDocument;
  }

  async findByEnseignant(ecoleId: string, enseignantId: string): Promise<TeacherProfileDocument | null> {
    return this.profileModel
      .findOne({
        ecoleId:      new Types.ObjectId(ecoleId),
        enseignantId: new Types.ObjectId(enseignantId),
      })
      .lean()
      .exec() as unknown as TeacherProfileDocument | null;
  }

  async findAllByEcole(ecoleId: string): Promise<TeacherProfileDocument[]> {
    return this.profileModel
      .find({ ecoleId: new Types.ObjectId(ecoleId) })
      .lean()
      .exec() as unknown as TeacherProfileDocument[];
  }

  async delete(ecoleId: string, enseignantId: string): Promise<void> {
    const res = await this.profileModel.deleteOne({
      ecoleId:      new Types.ObjectId(ecoleId),
      enseignantId: new Types.ObjectId(enseignantId),
    });
    if (res.deletedCount === 0) throw new NotFoundException('Profil enseignant introuvable');
  }
}
