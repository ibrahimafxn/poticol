import { Types } from 'mongoose';
import { CarnetPdfService } from './carnet-pdf.service';
import { CarnetService } from './carnet.service';

const ECOLE_ID = new Types.ObjectId();
const ELEVE_ID = new Types.ObjectId();
const USER = { userId: new Types.ObjectId().toString(), roles: ['DIRECTEUR'] };

function makeSchoolModel(
  school: Record<string, unknown> | null = {
    nom: 'Groupe Scolaire Les Coccinelles',
  },
) {
  return {
    findById: jest.fn().mockReturnValue({
      lean: () => ({ exec: () => Promise.resolve(school) }),
    }),
  };
}

function makeDossier(over: Record<string, unknown> = {}) {
  return {
    eleve: {
      id: ELEVE_ID.toString(),
      prenom: 'Aya',
      nom: 'Kouamé',
      cycleActuel: 'primaire',
    },
    parcours: [
      {
        anneeScol: '2025-2026',
        niveau: 'CE1',
        cycle: 'primaire',
        sectionId: 's1',
      },
    ],
    registreCompetences: { periodes: [] },
    registreNotes: {
      bulletins: [
        {
          anneeScol: '2025-2026',
          trimestre: 'T1',
          moyenneGenerale: 14.2,
          rang: 3,
          effectifClasse: 28,
        },
      ],
    },
    observations: [
      {
        periode: '2025-S1',
        cycle: 'primaire',
        texte: 'Très impliquée',
        auteurNom: 'Awa Koné',
        visibleParent: true,
      },
      {
        periode: '2025-S1',
        cycle: 'primaire',
        texte: 'Brouillon non validé',
        auteurNom: 'Awa Koné',
        visibleParent: false,
      },
    ],
    generatedAt: new Date().toISOString(),
    ...over,
  };
}

function service(
  dossier: ReturnType<typeof makeDossier>,
  school?: Record<string, unknown> | null,
) {
  const carnet = {
    getDossier: jest.fn().mockResolvedValue(dossier),
  } as unknown as CarnetService;
  const schoolModel = makeSchoolModel(
    school === undefined ? { nom: 'École' } : school,
  );
  return {
    svc: new CarnetPdfService(schoolModel as never, carnet),
    carnet,
    schoolModel,
  };
}

describe('CarnetPdfService.generateDossierPdf', () => {
  it('produit un Buffer PDF non vide', async () => {
    const { svc, carnet } = service(makeDossier());
    const pdf = await svc.generateDossierPdf(
      ELEVE_ID.toString(),
      ECOLE_ID.toString(),
      USER,
    );

    expect(Buffer.isBuffer(pdf)).toBe(true);
    expect(pdf.length).toBeGreaterThan(500);
    // En-tête de fichier PDF.
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    // L'accès aux données passe par CarnetService (qui asserte le périmètre).
    expect(carnet.getDossier).toHaveBeenCalledWith(
      ELEVE_ID.toString(),
      ECOLE_ID.toString(),
      USER,
    );
  });

  it('génère même sans compétences ni notes (registres vides)', async () => {
    const { svc } = service(
      makeDossier({
        registreCompetences: { periodes: [] },
        registreNotes: { bulletins: [] },
        observations: [],
      }),
    );
    const pdf = await svc.generateDossierPdf(
      ELEVE_ID.toString(),
      ECOLE_ID.toString(),
      USER,
    );
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });

  it("lève NotFound si l'école est introuvable", async () => {
    const { svc } = service(makeDossier(), null);
    await expect(
      svc.generateDossierPdf(ELEVE_ID.toString(), ECOLE_ID.toString(), USER),
    ).rejects.toThrow('École introuvable');
  });
});
