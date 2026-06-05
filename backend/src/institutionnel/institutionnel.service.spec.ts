import { Types } from 'mongoose';
import { InstitutionnelService } from './institutionnel.service';

function makeSchoolModel() {
  return {
    countDocuments: jest.fn().mockResolvedValue(12),
    find: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([{ _id: new Types.ObjectId() }]),
    }),
  };
}

describe('InstitutionnelService', () => {
  it('retourne le portail métier DTSI avec les permissions SIGE', async () => {
    const schoolModel = makeSchoolModel();
    const eleveModel = { countDocuments: jest.fn().mockResolvedValue(480) };
    const userModel = { countDocuments: jest.fn().mockResolvedValue(13) };
    const service = new InstitutionnelService(
      schoolModel as never,
      eleveModel as never,
      userModel as never,
    );

    const home = await service.getHome({ userId: 'u1', roles: ['DTSI'] });

    expect(home.profile?.code).toBe('DTSI');
    expect(home.workspace.titre).toBe('Poste de pilotage DTSI');
    expect(home.workspace.priorites).toEqual(
      expect.arrayContaining(['Surveiller la santé des flux SIGE.']),
    );
    expect(home.permissions).toContain('sige.admin');
    expect(home.kpis).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'flux_sige',
          label: 'Flux SIGE actifs',
        }),
      ]),
    );
    expect(home.widgets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'connecteur_sige',
          titre: 'Connecteur SIGE',
        }),
      ]),
    );
    expect(home.indicateurs).toEqual({
      ecoles: 12,
      eleves: 480,
      comptesDemoInstitutionnels: 13,
    });
  });

  it('limite les indicateurs DREN au périmètre régional', async () => {
    const schoolModel = makeSchoolModel();
    const eleveModel = { countDocuments: jest.fn().mockResolvedValue(85) };
    const userModel = { countDocuments: jest.fn().mockResolvedValue(13) };
    const service = new InstitutionnelService(
      schoolModel as never,
      eleveModel as never,
      userModel as never,
    );

    const home = await service.getHome({
      userId: 'u2',
      roles: ['DREN'],
      scopeRegion: 'Abidjan 1',
    });

    expect(home.profile?.code).toBe('DREN');
    expect(home.workspace.titre).toBe('Poste de pilotage DREN');
    expect(home.kpis).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'ecoles_region',
          label: 'Écoles région',
        }),
      ]),
    );
    expect(home.scope).toEqual({ type: 'regional', region: 'Abidjan 1' });
    expect(schoolModel.countDocuments).toHaveBeenCalledWith({
      regionDrena: 'Abidjan 1',
    });
    expect(schoolModel.find).toHaveBeenCalledWith({ regionDrena: 'Abidjan 1' });
    expect(eleveModel.countDocuments).toHaveBeenCalledWith({
      actif: true,
      ecoleId: { $in: expect.any(Array) },
    });
  });
});
