import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

/**
 * Valide qu'un paramètre de route est un ObjectId Mongo bien formé.
 * Sans cela, `new Types.ObjectId(valeurInvalide)` lève une BSONError
 * synchrone non gérée → réponse 500 opaque au lieu d'un 400 explicite.
 */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) {
      throw new BadRequestException('Identifiant invalide');
    }
    return value;
  }
}
