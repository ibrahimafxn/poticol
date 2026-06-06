import { Test, TestingModule } from '@nestjs/testing';
import { SubscriptionExpiryService } from './subscription-expiry.service';
import { SubscriptionsService } from './subscriptions.service';
import { SchoolsService } from '../schools/schools.service';
import { MailService } from '../mail/mail.service';

const jours = (n: number) => new Date(Date.now() + n * 86_400_000);

const school = { adminEmail: 'admin@ecole.ci', nom: 'École Test' };

describe('SubscriptionExpiryService', () => {
  let service: SubscriptionExpiryService;
  let subs: {
    getAbonnementsActifsExpirantAvant: jest.Mock;
    marquerWarningEnvoye: jest.Mock;
    expirer: jest.Mock;
  };
  let schools: { findById: jest.Mock; suspend: jest.Mock };
  let mail: {
    sendExpirationAbonnement: jest.Mock;
    sendAbonnementSuspendu: jest.Mock;
  };

  beforeEach(async () => {
    subs = {
      getAbonnementsActifsExpirantAvant: jest.fn().mockResolvedValue([]),
      marquerWarningEnvoye: jest.fn().mockResolvedValue(undefined),
      expirer: jest.fn().mockResolvedValue(undefined),
    };
    schools = {
      findById: jest.fn().mockResolvedValue(school),
      suspend: jest.fn().mockResolvedValue(undefined),
    };
    mail = {
      sendExpirationAbonnement: jest.fn().mockResolvedValue(undefined),
      sendAbonnementSuspendu: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionExpiryService,
        { provide: SubscriptionsService, useValue: subs },
        { provide: SchoolsService, useValue: schools },
        { provide: MailService, useValue: mail },
      ],
    }).compile();

    service = module.get<SubscriptionExpiryService>(SubscriptionExpiryService);
  });

  it('suspend chaque abonnement échu : expire, suspend l’école, notifie', async () => {
    subs.getAbonnementsActifsExpirantAvant.mockResolvedValueOnce([
      {
        _id: 's1',
        ecoleId: 'ecole1',
        plan: 'standard',
        dateFin: jours(-1),
        warningsSent: [],
      },
    ]);

    await service.handleExpiration();

    expect(subs.expirer).toHaveBeenCalledWith('s1');
    expect(schools.suspend).toHaveBeenCalledWith('ecole1');
    expect(mail.sendAbonnementSuspendu).toHaveBeenCalledWith(
      expect.objectContaining({ to: school.adminEmail, plan: 'Standard' }),
    );
  });

  it('envoie un avertissement à chaque palier J-7 / J-3 / J-1 et le marque', async () => {
    const sub = {
      _id: 's2',
      ecoleId: 'ecole2',
      plan: 'premium',
      dateFin: jours(5),
      warningsSent: [],
    };
    subs.getAbonnementsActifsExpirantAvant
      .mockResolvedValueOnce([]) // échus du jour
      .mockResolvedValueOnce([sub]) // J-7
      .mockResolvedValueOnce([sub]) // J-3
      .mockResolvedValueOnce([sub]); // J-1

    await service.handleExpiration();

    expect(mail.sendExpirationAbonnement).toHaveBeenCalledTimes(3);
    expect(subs.marquerWarningEnvoye).toHaveBeenCalledWith('s2', 7);
    expect(subs.marquerWarningEnvoye).toHaveBeenCalledWith('s2', 3);
    expect(subs.marquerWarningEnvoye).toHaveBeenCalledWith('s2', 1);
    expect(mail.sendExpirationAbonnement).toHaveBeenCalledWith(
      expect.objectContaining({ plan: 'Premium', joursRestants: 7 }),
    );
  });

  it('n’envoie pas de doublon si le palier a déjà été averti', async () => {
    subs.getAbonnementsActifsExpirantAvant
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          _id: 's3',
          ecoleId: 'ecole3',
          plan: 'standard',
          dateFin: jours(5),
          warningsSent: [7],
        },
      ]);

    await service.handleExpiration();

    expect(mail.sendExpirationAbonnement).not.toHaveBeenCalled();
    expect(subs.marquerWarningEnvoye).not.toHaveBeenCalled();
  });

  it('ignore dans les avertissements un abonnement déjà expiré', async () => {
    subs.getAbonnementsActifsExpirantAvant
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          _id: 's4',
          ecoleId: 'ecole4',
          plan: 'standard',
          dateFin: jours(-2),
          warningsSent: [],
        },
      ]);

    await service.handleExpiration();

    expect(mail.sendExpirationAbonnement).not.toHaveBeenCalled();
  });

  it('n’interrompt pas le traitement si une suspension échoue', async () => {
    subs.getAbonnementsActifsExpirantAvant.mockResolvedValueOnce([
      {
        _id: 'ko',
        ecoleId: 'ecoleKo',
        plan: 'standard',
        dateFin: jours(-1),
        warningsSent: [],
      },
      {
        _id: 'ok',
        ecoleId: 'ecoleOk',
        plan: 'standard',
        dateFin: jours(-1),
        warningsSent: [],
      },
    ]);
    schools.findById.mockRejectedValueOnce(new Error('école introuvable'));

    await expect(service.handleExpiration()).resolves.toBeUndefined();
    // Le second abonnement est tout de même traité.
    expect(subs.expirer).toHaveBeenCalledWith('ok');
    expect(subs.expirer).not.toHaveBeenCalledWith('ko');
  });
});
