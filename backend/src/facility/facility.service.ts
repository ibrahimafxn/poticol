import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Facility, FacilityDocument } from './facility.schema';
import { CreateFacilityDto } from './dto/create-facility.dto';

@Injectable()
export class FacilityService {
  constructor(
    @InjectModel(Facility.name)
    private readonly facilityModel: Model<FacilityDocument>,
  ) {}

  async create(ecoleId: string, dto: CreateFacilityDto): Promise<FacilityDocument> {
    return this.facilityModel.create({
      ...dto,
      ecoleId:     new Types.ObjectId(ecoleId),
      etat:        dto.etat ?? 'bon',
      equipements: dto.equipements ?? [],
    });
  }

  async findAll(ecoleId: string): Promise<FacilityDocument[]> {
    return this.facilityModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), actif: true })
      .lean()
      .exec() as unknown as FacilityDocument[];
  }

  async update(ecoleId: string, id: string, dto: Partial<CreateFacilityDto>): Promise<FacilityDocument> {
    const doc = await this.facilityModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) },
      { $set: dto },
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
}
