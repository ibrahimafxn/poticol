import { AiPromptService } from './ai-prompt.service';
import { ObjectifAssistantIa } from './dto/assistant-ia.dto';

describe('AiPromptService', () => {
  it('construit un prompt JSON strict à partir du profil élève IA', () => {
    const service = new AiPromptService();

    const prompt = service.buildParentSupportPrompt(
      {
        version: 'profil-eleve-ia.v1',
        identite: { prenom: 'Awa', initiales: 'AK' },
        notes: { moyenneGenerale: 11.5 },
        diagnostic: { matieresFragiles: ['Mathématiques'] },
      },
      {
        objectif: ObjectifAssistantIa.AIDE_PARENT,
        question: 'Que faire a la maison ?',
      },
    );

    expect(prompt.system).toContain('conseiller educatif professionnel');
    expect(prompt.system).toContain('JSON valide');
    expect(JSON.parse(prompt.user)).toMatchObject({
      objectif: ObjectifAssistantIa.AIDE_PARENT,
      questionParent: 'Que faire a la maison ?',
      contraintes: {
        pasDeDonneesInventees: true,
        pasDeDecisionAutomatiqueDefavorable: true,
      },
    });
    expect(prompt.responseSchema).toHaveProperty('conseilsParent');
  });
});
