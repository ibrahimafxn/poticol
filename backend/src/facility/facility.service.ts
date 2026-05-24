import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Facility, FacilityDocument, TypeLocal, UsageLocal } from './facility.schema';
import { CreateFacilityDto } from './dto/create-facility.dto';

@Injectable()
export class FacilityService {
  constructor(
    @InjectModel(Facility.name)
    private readonly facilityModel: Model<FacilityDocument>,
  ) {}

  async create(ecoleId: string, dto: CreateFacilityDto): Promise<FacilityDocument> {
    const equipementsDetails = dto.equipementsDetails ?? this.detailsFromLegacyEquipment(dto.equipements);
    return this.facilityModel.create({
      ...dto,
      ecoleId:     new Types.ObjectId(ecoleId),
      etat:        dto.etat ?? 'bon',
      usage:       dto.usage ?? this.inferUsage(dto.type),
      equipements: dto.equipements ?? equipementsDetails.map((item) => item.nom),
      equipementsDetails,
    });
  }

  async findAll(ecoleId: string): Promise<FacilityDocument[]> {
    return this.facilityModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), actif: true })
      .lean()
      .exec() as unknown as FacilityDocument[];
  }

  async update(ecoleId: string, id: string, dto: Partial<CreateFacilityDto>): Promise<FacilityDocument> {
    const equipementsDetails = dto.equipementsDetails ?? (dto.equipements ? this.detailsFromLegacyEquipment(dto.equipements) : undefined);
    const patch = {
      ...dto,
      ...(dto.equipementsDetails
        ? {
            equipementsDetails,
            equipements: equipementsDetails?.map((item) => item.nom),
          }
        : dto.equipements
          ? {
              equipementsDetails,
              equipements: dto.equipements,
            }
          : {}),
    };

    const doc = await this.facilityModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) },
      { $set: patch },
      { returnDocument: 'after', new: true },
    );
    if (!doc) throw new NotFoundException('Local introuvable');
    return doc;
  }

  async remove(ecoleId: string, id: string): Promise<void> {
    const res = await this.facilityModel.updateOne(
      { _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) },
      { $set: { actif: false } },
    );
    if (res.matchedCount === 0) throw new NotFoundException('Local introuvable');
  }

  async findAllRaw(ecoleId: string): Promise<FacilityDocument[]> {
    return this.facilityModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), actif: true })
      .lean()
      .exec() as unknown as FacilityDocument[];
  }

  private inferUsage(type: TypeLocal): UsageLocal {
    if (type === TypeLocal.SALLE_CLASSE || type === TypeLocal.BIBLIOTHEQUE || type === TypeLocal.SALLE_SPORT) {
      return UsageLocal.PEDAGOGIQUE;
    }
    if (type === TypeLocal.BUREAU) {
      return UsageLocal.ADMINISTRATIF;
    }
    if (type === TypeLocal.BLOC_SANITAIRE) {
      return UsageLocal.SANITAIRE;
    }
    return UsageLocal.AUTRE;
  }

  private detailsFromLegacyEquipment(equipements?: string[]) {
    return (equipements ?? [])
      .filter((nom) => nom.trim().length > 0)
      .map((nom) => ({ nom, quantite: 1, etat: 'bon' }));
  }
}
