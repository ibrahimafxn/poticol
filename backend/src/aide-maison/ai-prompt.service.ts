import { Injectable } from '@nestjs/common';
import { ObjectifAssistantIa } from './dto/assistant-ia.dto';

export interface AssistantIaInput {
  objectif: ObjectifAssistantIa;
  question?: string | null;
}

export interface AssistantIaPrompt {
  system: string;
  user: string;
  responseSchema: Record<string, unknown>;
}

@Injectable()
export class AiPromptService {
  buildParentSupportPrompt(
    profilEleveIa: Record<string, unknown>,
    input: AssistantIaInput,
  ): AssistantIaPrompt {
    const responseSchema = {
      resume: 'string',
      forces: ['string'],
      pointsAttention: ['string'],
      conseilsParent: [
        {
          titre: 'string',
          action: 'string',
          dureeMinutes: 'number',
          frequence: 'string',
          materiel: ['string'],
        },
      ],
      planEtude7Jours: [
        {
          jour: 'string',
          activite: 'string',
          dureeMinutes: 'number',
        },
      ],
      alertes: [
        {
          niveau: 'info | attention',
          message: 'string',
          actionRecommandee: 'string',
        },
      ],
      limites: ['string'],
    };

    return {
      system: [
        'Tu es un conseiller educatif professionnel pour Doniso.',
        this.roleInstruction(input.objectif),
        'Tu utilises uniquement le profil eleve IA fourni par le backend Doniso.',
        "Tu ne poses jamais de diagnostic medical, social ou psychologique.",
        "Tu n'accuses jamais l'enfant, le parent ou l'enseignant.",
        'Tu proposes des actions simples, courtes, realistes, compatibles mobile et faible connectivite.',
        "Tu recommandes une revue humaine par la direction ou l'enseignant quand les donnees sont insuffisantes ou sensibles.",
        'Tu reponds uniquement en JSON valide conforme au schema demande.',
      ].join(' '),
      user: JSON.stringify({
        objectif: input.objectif,
        questionParent: input.question ?? null,
        contraintes: {
          ton: 'simple, encourageant, factuel, non stigmatisant',
          langue: 'fr-FR',
          format: 'JSON strict',
          pasDeDonneesInventees: true,
          pasDeDecisionAutomatiqueDefavorable: true,
        },
        profilEleveIa,
        schemaSortie: responseSchema,
      }),
      responseSchema,
    };
  }

  private roleInstruction(objectif: ObjectifAssistantIa): string {
    if (objectif === ObjectifAssistantIa.RESUME_ENSEIGNANT) {
      return "Tu aides un enseignant a comprendre rapidement les difficultes d'un eleve et a preparer une action pedagogique.";
    }
    if (objectif === ObjectifAssistantIa.PRIORITES_DIRECTION) {
      return 'Tu aides une direction scolaire a prioriser les validations, suivis et actions de prevention.';
    }
    return 'Tu aides un parent a encadrer son enfant a la maison ou pendant les vacances.';
  }
}
