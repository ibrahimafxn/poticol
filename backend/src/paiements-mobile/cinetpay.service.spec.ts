import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { CinetpayService } from './cinetpay.service';

function makeConfig(values: Record<string, string | undefined>): ConfigService {
  return {
    get: (k: string, d?: string) => values[k] ?? d,
    getOrThrow: (k: string) => {
      const v = values[k];
      if (!v) throw new Error(`missing ${k}`);
      return v;
    },
  } as unknown as ConfigService;
}

describe('CinetpayService', () => {
  describe('getMode', () => {
    it('défaut = sandbox', () => {
      const s = new CinetpayService(makeConfig({}));
      expect(s.getMode()).toBe('sandbox');
    });
    it('production si explicite', () => {
      const s = new CinetpayService(
        makeConfig({ CINETPAY_MODE: 'production' }),
      );
      expect(s.getMode()).toBe('production');
    });
    it('valeur invalide retombe sur sandbox', () => {
      const s = new CinetpayService(makeConfig({ CINETPAY_MODE: 'staging' }));
      expect(s.getMode()).toBe('sandbox');
    });
  });

  describe('isConfigured', () => {
    it('false si pas de clés', () => {
      const s = new CinetpayService(makeConfig({}));
      expect(s.isConfigured()).toBe(false);
    });
    it('true si API_KEY + SITE_ID', () => {
      const s = new CinetpayService(
        makeConfig({
          CINETPAY_API_KEY: 'k',
          CINETPAY_SITE_ID: 's',
        }),
      );
      expect(s.isConfigured()).toBe(true);
    });
  });

  describe('verifierSignatureIpn', () => {
    it('false si pas de signature fournie', () => {
      const s = new CinetpayService(
        makeConfig({ CINETPAY_SECRET_KEY: 'topsecret' }),
      );
      expect(s.verifierSignatureIpn({}, undefined)).toBe(false);
    });

    it('false si secret non configuré', () => {
      const s = new CinetpayService(makeConfig({}));
      expect(s.verifierSignatureIpn({}, 'whatever')).toBe(false);
    });

    it('valide une signature correctement calculée', () => {
      const secret = 'topsecret';
      const s = new CinetpayService(
        makeConfig({ CINETPAY_SECRET_KEY: secret }),
      );
      const payload = {
        cpm_site_id: '12345',
        cpm_trans_id: 'DON-TEST-1',
        cpm_trans_date: '2026-05-17',
        cpm_amount: '5000',
        cpm_currency: 'XOF',
        signature: 'sig',
        payment_method: 'OMCIDIRECT',
        cel_phone_num: '0707070707',
        cpm_phone_prefixe: '225',
        cpm_language: 'FR',
        cpm_version: 'V2',
        cpm_payment_config: 'SINGLE',
        cpm_page_action: 'PAYMENT',
        cpm_custom: '',
        cpm_designation: 'Frais',
        cpm_error_message: '',
      };
      const concat = [
        'cpm_site_id',
        'cpm_trans_id',
        'cpm_trans_date',
        'cpm_amount',
        'cpm_currency',
        'signature',
        'payment_method',
        'cel_phone_num',
        'cpm_phone_prefixe',
        'cpm_language',
        'cpm_version',
        'cpm_payment_config',
        'cpm_page_action',
        'cpm_custom',
        'cpm_designation',
        'cpm_error_message',
      ]
        .map((f) => String(payload[f as keyof typeof payload] ?? ''))
        .join('');
      const sig = createHmac('sha256', secret).update(concat).digest('hex');

      expect(s.verifierSignatureIpn(payload, sig)).toBe(true);
    });

    it('rejette une signature falsifiée', () => {
      const s = new CinetpayService(
        makeConfig({ CINETPAY_SECRET_KEY: 'topsecret' }),
      );
      const payload = { cpm_trans_id: 'X' };
      expect(s.verifierSignatureIpn(payload, 'deadbeef')).toBe(false);
    });
  });
});
