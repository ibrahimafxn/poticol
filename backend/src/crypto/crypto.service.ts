import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits — recommandé pour GCM
const TAG_LENGTH = 16; // 128 bits

@Injectable()
export class CryptoService {
  private readonly key: Buffer;

  constructor(private config: ConfigService) {
    const raw = this.config.getOrThrow<string>('ENCRYPTION_KEY');
    // La clé doit être un hex de 64 caractères (32 octets = 256 bits)
    if (!/^[0-9a-fA-F]{64}$/.test(raw)) {
      throw new Error('ENCRYPTION_KEY must be a 64-char hex string (256 bits)');
    }
    this.key = Buffer.from(raw, 'hex');
  }

  /**
   * Chiffre une chaîne en AES-256-GCM.
   * Format retourné : <iv_hex>:<tag_hex>:<ciphertext_hex>
   */
  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, this.key, iv, {
      authTagLength: TAG_LENGTH,
    });

    const encrypted = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();

    return [
      iv.toString('hex'),
      tag.toString('hex'),
      encrypted.toString('hex'),
    ].join(':');
  }

  /**
   * Déchiffre une chaîne produite par encrypt().
   */
  decrypt(ciphertext: string): string {
    const [ivHex, tagHex, dataHex] = ciphertext.split(':');
    if (!ivHex || !tagHex || !dataHex) {
      throw new Error('Format de données chiffrées invalide');
    }

    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const data = Buffer.from(dataHex, 'hex');

    const decipher = crypto.createDecipheriv(ALGORITHM, this.key, iv, {
      authTagLength: TAG_LENGTH,
    });
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(data), decipher.final()]).toString(
      'utf8',
    );
  }

  /**
   * Chiffre uniquement si la valeur est non nulle/vide.
   */
  encryptIfPresent(value: string | null | undefined): string | null {
    if (!value) return null;
    return this.encrypt(value);
  }

  /**
   * Déchiffre uniquement si la valeur est non nulle/vide.
   */
  decryptIfPresent(value: string | null | undefined): string | null {
    if (!value) return null;
    return this.decrypt(value);
  }
}
