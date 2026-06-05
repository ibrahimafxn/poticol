import { Types } from 'mongoose';
import { NiveauMaitrise } from '../acquis/acquis.schema';
import { TypeEvaluation, Trimestre } from '../evaluations/evaluation.schema';
import { Role } from '../common/enums/roles.enum';
import {
  SourceDiagnosticPedagogique,
  StatutGuidePedagogique,
  StatutRecommandationParentale,
} from './aide-maison.schema';
import { AideMaisonService } from './aide-maison.service';

function chain<T>(value: T) {
  const api = {
    select: jest.fn(() => api),
    sort: jest.fn(() => api),
    populate: jest.fn(() => api),
    lean: jest.fn(() => api),
    exec: jest.fn().mockResolvedValue(value),
  };
  return api;
}

describe('AideMaisonService', () => {
  const ecoleId = new Types.ObjectId();
  const eleveId = new Types.ObjectId();
  const userId = new Types.ObjectId();

  it('génère des recommandations candidates à partir des acquis et évaluations faibles', async () => {
    const guide = {
      _id: new Types.ObjectId(),
      ecoleId,
      titre: 'Renforcer la lecture',
      statut: StatutGuidePedagogique.VALIDE,
    };
    const eleveModel = {
      findById: jest.fn().mockReturnValue(
        chain({
          _id: eleveId,
          ecoleId,
          sectionId: new Types.ObjectId(),
          parentIds: [],
        }),
      ),
    };
    const acquisModel = {
      find: jest.fn().mockReturnValue(
        chain([
          {
            _id: new Types.ObjectId(),
            ecoleId,
            eleveId,
            competence: 'Reconnaître les syllabes simples',
            domaine: 'Langage',
            niveau: NiveauMaitrise.EN_COURS,
            periode: '2026-S1',
            saisiPar: userId.toString(),
          },
          {
            _id: new Types.ObjectId(),
            ecoleId,
            eleveId,
            competence: 'Lire des mots fréquents',
            domaine: 'Langage',
            niveau: NiveauMaitrise.NON_EVALUE,
            periode: '2026-S1',
            saisiPar: userId.toString(),
          },
        ]),
      ),
    };
    const evalModel = {
      find: jest.fn().mockReturnValue(
        chain([
          {
            _id: new Types.ObjectId(),
            ecoleId,
            eleveId,
            sectionId: new Types.ObjectId(),
            matiere: 'Mathématiques',
            type: TypeEvaluation.DEVOIR,
            note: 7,
            bareme: 20,
            coefficient: 1,
            trimestre: Trimestre.T1,
            anneeScol: '2025-2026',
            dateEval: new Date(),
            saisiPar: userId,
          },
          {
            _id: new Types.ObjectId(),
            ecoleId,
            eleveId,
            sectionId: new Types.ObjectId(),
            matiere: 'Mathématiques',
            type: TypeEvaluation.INTERROGATION,
            note: 8,
            bareme: 20,
            coefficient: 1,
            trimestre: Trimestre.T1,
            anneeScol: '2025-2026',
            dateEval: new Date(),
            saisiPar: userId,
          },
        ]),
      ),
    };
    const guideModel = {
      findOne: jest.fn().mockReturnValue(chain(guide)),
    };
    const recoModel = {
      findOneAndUpdate: jest.fn().mockImplementation((identity, update) =>
        chain({
          _id: new Types.ObjectId(),
          ...update.$setOnInsert,
          ...update.$set,
        }),
      ),
    };
    const feedbackModel = {};
    const sectionAccess = {
      getSectionIdsForUser: jest.fn().mockResolvedValue(null),
    };
    const service = new AideMaisonService(
      guideModel as never,
      recoModel as never,
      feedbackModel as never,
      acquisModel as never,
      evalModel as never,
      eleveModel as never,
      sectionAccess as never,
    );

    const result = await service.runDiagnosticsForEleve(
      eleveId.toString(),
      ecoleId.toString(),
      { userId: userId.toString(), roles: [Role.ENSEIGNANT] },
    );

    expect(result.total).toBe(2);
    expect(recoModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
    expect(recoModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        source: SourceDiagnosticPedagogique.ACQUIS,
        domaine: 'Langage',
      }),
      expect.objectContaining({
        $set: expect.objectContaining({ guideId: guide._id }),
      }),
      expect.any(Object),
    );
    expect(recoModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        source: SourceDiagnosticPedagogique.EVALUATION,
        matiere: 'Mathématiques',
      }),
      expect.objectContaining({
        $setOnInsert: expect.objectContaining({
          statut: StatutRecommandationParentale.CANDIDATE,
        }),
      }),
      expect.any(Object),
    );
  });
});
