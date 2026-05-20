import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { PaiementCinetpay, PaiementCinetpaySchema } from './paiement-cinetpay.schema';
import { Frais, FraisSchema } from '../frais/frais.schema';
import { Paiement, PaiementSchema } from '../frais/paiement.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { User, UserSchema } from '../auth/user.schema';
import { AuthModule } from '../auth/auth.module';
import { CinetpayService } from './cinetpay.service';
import { PaiementsMobileService } from './paiements-mobile.service';
import { PaiementsMobileController } from './paiements-mobile.controller';

@Module({
  imports: [
    ConfigModule,
    AuthModule,
    MongooseModule.forFeature([
      { name: PaiementCinetpay.name, schema: PaiementCinetpaySchema },
      { name: Frais.name,            schema: FraisSchema },
      { name: Paiement.name,         schema: PaiementSchema },
      { name: Eleve.name,            schema: EleveSchema },
      { name: User.name,             schema: UserSchema },
    ]),
  ],
  providers:   [CinetpayService, PaiementsMobileService],
  controllers: [PaiementsMobileController],
  exports:     [PaiementsMobileService],
})
export class PaiementsMobileModule {}
