import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { CinetPayService } from './cinetpay.service';

describe('CinetPayService', () => {
  it('can be instantiated without CinetPay env vars', async () => {
    const module = await Test.createTestingModule({
      providers: [
        CinetPayService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((_key: string, fallback?: string) => fallback),
          },
        },
      ],
    }).compile();

    expect(module.get(CinetPayService)).toBeDefined();
  });

  it('refuses payment initialization when not configured', async () => {
    const module = await Test.createTestingModule({
      providers: [
        CinetPayService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((_key: string, fallback?: string) => fallback),
          },
        },
      ],
    }).compile();

    const service = module.get(CinetPayService);

    await expect(
      service.initierPaiement({
        transactionId: 'txn-123',
        montant: 1000,
        devise: 'XOF',
        description: 'Test',
        nomClient: 'Admin',
        emailClient: 'admin@example.com',
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
