import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';

export interface CinetpayInitParams {
  transactionId: string;
  amount: number;
  currency: 'XOF' | 'XAF' | 'CDF' | 'GNF';
  description: string;
  customer: {
    name: string;
    surname: string;
    email?: string;
    phone: string;
    address?: string;
    city?: string;
  };
  returnUrl: string;
  notifyUrl: string;
}

export interface CinetpayInitResult {
  paymentToken: string;
  paymentUrl: string;
}

export interface CinetpayCheckResult {
  status:
    | 'ACCEPTED'
    | 'PENDING'
    | 'REFUSED'
    | 'CANCELLED'
    | 'WAITING_CUSTOMER_PAYMENT';
  code: string;
  message: string;
  amount: number;
  currency: string;
  operatorId?: string;
  paymentMethod?: string;
}

const ENDPOINTS = {
  sandbox: {
    init: 'https://api-checkout.cinetpay.com/v2/payment',
    check: 'https://api-checkout.cinetpay.com/v2/payment/check',
  },
  production: {
    init: 'https://api-checkout.cinetpay.com/v2/payment',
    check: 'https://api-checkout.cinetpay.com/v2/payment/check',
  },
};

/**
 * Adapter HTTP CinetPay. Couvre les opérateurs Mobile Money de la zone
 * UEMOA (Orange Money, MTN Money, Wave, Moov...) via une API unique.
 *
 * Documentation officielle CinetPay V2 (vérifiée 2024-2025). En sandbox
 * la clé/site_id sont fournis par le dashboard test CinetPay.
 */
@Injectable()
export class CinetpayService {
  private readonly logger = new Logger(CinetpayService.name);

  constructor(private readonly config: ConfigService) {}

  /** Mode courant (sandbox par défaut tant que pas explicitement en prod). */
  getMode(): 'sandbox' | 'production' {
    const m = (
      this.config.get<string>('CINETPAY_MODE') ?? 'sandbox'
    ).toLowerCase();
    return m === 'production' ? 'production' : 'sandbox';
  }

  isConfigured(): boolean {
    return (
      !!this.config.get<string>('CINETPAY_API_KEY') &&
      !!this.config.get<string>('CINETPAY_SITE_ID')
    );
  }

  /** Initialise une transaction CinetPay et renvoie l'URL de redirection. */
  async initierTransaction(p: CinetpayInitParams): Promise<CinetpayInitResult> {
    const mode = this.getMode();
    const apikey = this.config.getOrThrow<string>('CINETPAY_API_KEY');
    const siteId = this.config.getOrThrow<string>('CINETPAY_SITE_ID');

    const body = {
      apikey,
      site_id: siteId,
      transaction_id: p.transactionId,
      amount: p.amount,
      currency: p.currency,
      description: p.description.slice(0, 130),
      customer_name: p.customer.name,
      customer_surname: p.customer.surname,
      customer_email: p.customer.email ?? '',
      customer_phone_number: p.customer.phone,
      customer_address: p.customer.address ?? '',
      customer_city: p.customer.city ?? '',
      customer_country: 'CI',
      customer_state: 'CI',
      customer_zip_code: '00225',
      return_url: p.returnUrl,
      notify_url: p.notifyUrl,
      channels: 'MOBILE_MONEY',
      lang: 'FR',
    };

    const res = await fetch(ENDPOINTS[mode].init, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as {
      code?: string;
      message?: string;
      description?: string;
      data?: { payment_token?: string; payment_url?: string };
    };

    if (!res.ok || json.code !== '201' || !json.data?.payment_url) {
      this.logger.warn(
        `CinetPay init KO: ${json.code} ${json.message} ${json.description}`,
      );
      throw new HttpException(
        `Échec initiation CinetPay : ${json.message ?? json.description ?? 'erreur inconnue'}`,
        502,
      );
    }

    return {
      paymentToken: json.data.payment_token ?? '',
      paymentUrl: json.data.payment_url,
    };
  }

  /** Vérifie l'état réel d'une transaction (source de vérité côté CinetPay). */
  async verifierTransaction(
    transactionId: string,
  ): Promise<CinetpayCheckResult> {
    const mode = this.getMode();
    const apikey = this.config.getOrThrow<string>('CINETPAY_API_KEY');
    const siteId = this.config.getOrThrow<string>('CINETPAY_SITE_ID');

    const res = await fetch(ENDPOINTS[mode].check, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apikey,
        site_id: siteId,
        transaction_id: transactionId,
      }),
    });
    const json = (await res.json()) as {
      code?: string;
      message?: string;
      data?: {
        amount?: number;
        currency?: string;
        status?: string;
        operator_id?: string;
        payment_method?: string;
      };
    };

    if (!res.ok || !json.data) {
      throw new HttpException(
        `Vérification CinetPay échouée : ${json.message ?? 'no data'}`,
        502,
      );
    }

    const status = (
      json.data.status ?? ''
    ).toUpperCase() as CinetpayCheckResult['status'];
    return {
      status,
      code: json.code ?? '',
      message: json.message ?? '',
      amount: json.data.amount ?? 0,
      currency: json.data.currency ?? 'XOF',
      operatorId: json.data.operator_id,
      paymentMethod: json.data.payment_method,
    };
  }

  /**
   * Vérifie la signature HMAC d'un IPN CinetPay.
   * CinetPay envoie un header `x-token` qui est le HMAC SHA-256 du payload
   * concaténé selon une convention documentée. On utilise un secret partagé
   * (CINETPAY_SECRET_KEY).
   */
  verifierSignatureIpn(
    payload: Record<string, string | number>,
    signature: string | undefined,
  ): boolean {
    if (!signature) return false;
    const secret = this.config.get<string>('CINETPAY_SECRET_KEY');
    if (!secret) return false;

    // Convention CinetPay : concaténation des champs dans un ordre fixe.
    // Champs typiques de l'IPN.
    const fields = [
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
    ];
    const concat = fields.map((f) => String(payload[f] ?? '')).join('');
    const computed = createHmac('sha256', secret).update(concat).digest('hex');
    return signature.toLowerCase() === computed.toLowerCase();
  }
}
