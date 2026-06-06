import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { PersonnelEnseignantBuilder } from './personnel-enseignant.builder';
import { User } from '../../auth/user.schema';
import { Section } from '../../sections/section.schema';
import { TeacherProfile } from '../../teacher-profile/teacher-profile.schema';

const ecoleId = new Types.ObjectId().toString();
const anneeScol = '2025-2026';

const enseignants = [
  { _id: 'u1', nom: 'Koné', prenom: 'Awa', email: 'awa@x.ci' },
  { _id: 'u2', nom: 'Traoré', prenom: 'Ben', email: 'ben@x.ci' },
  { _id: 'u3', email: 'sans-nom@x.ci' }, // nom/prenom absents → fallback ''
];

const sections = [
  { nom: 'GS-A', enseignantId: 'u1' },
  { nom: 'GS-B', enseignantId: 'u1' },
  { nom: 'PS-sans-titulaire', enseignantId: null },
];

const profiles = [
  {
    enseignantId: 'u1',
    statutEmploi: 'Fonctionnaire',
    diplomePrincipal: 'CEAP',
    anneeExperience: 5,
  },
];

function chainSelectLean(data: unknown) {
  return {
    select: () => ({ lean: () => ({ exec: () => Promise.resolve(data) }) }),
  };
}
function chainLean(data: unknown) {
  return { lean: () => ({ exec: () => Promise.resolve(data) }) };
}

describe('PersonnelEnseignantBuilder', () => {
  let builder: PersonnelEnseignantBuilder;
  let mockUserModel: { find: jest.Mock };
  let mockSectionModel: { find: jest.Mock };
  let mockProfileModel: { find: jest.Mock };

  beforeEach(async () => {
    mockUserModel = {
      find: jest.fn().mockReturnValue(chainSelectLean(enseignants)),
    };
    mockSectionModel = {
      find: jest.fn().mockReturnValue(chainSelectLean(sections)),
    };
    mockProfileModel = { find: jest.fn().mockReturnValue(chainLean(profiles)) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonnelEnseignantBuilder,
        { provide: getModelToken(User.name), useValue: mockUserModel },
        { provide: getModelToken(Section.name), useValue: mockSectionModel },
        {
          provide: getModelToken(TeacherProfile.name),
          useValue: mockProfileModel,
        },
      ],
    }).compile();

    builder = module.get<PersonnelEnseignantBuilder>(
      PersonnelEnseignantBuilder,
    );
  });

  it('associe à chaque enseignant ses classes assignées', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(
      res.lignes.find((l) => l.email === 'awa@x.ci')!.classesAssignees,
    ).toEqual(['GS-A', 'GS-B']);
    expect(
      res.lignes.find((l) => l.email === 'ben@x.ci')!.classesAssignees,
    ).toEqual([]);
  });

  it('fusionne le profil enseignant (statut, diplôme, expérience)', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.lignes.find((l) => l.email === 'awa@x.ci')!).toMatchObject({
      statutEmploi: 'Fonctionnaire',
      diplomePrincipal: 'CEAP',
      anneeExperience: 5,
    });
  });

  it('renseigne des valeurs par défaut sans profil', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.lignes.find((l) => l.email === 'ben@x.ci')!).toMatchObject({
      statutEmploi: 'non renseigné',
      diplomePrincipal: null,
      anneeExperience: null,
    });
  });

  it('remplace nom/prénom absents par une chaîne vide', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const sansNom = res.lignes.find((l) => l.email === 'sans-nom@x.ci')!;
    expect(sansNom.nom).toBe('');
    expect(sansNom.prenom).toBe('');
  });

  it('compte le personnel avec et sans profil', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res).toMatchObject({
      totalEnseignants: 3,
      avecProfil: 1,
      sansProfil: 2,
    });
  });

  it('ignore les sections sans titulaire dans la cartographie des classes', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    // « PS-sans-titulaire » (enseignantId null) n'apparaît dans aucune ligne.
    const toutesClasses = res.lignes.flatMap((l) => l.classesAssignees);
    expect(toutesClasses).not.toContain('PS-sans-titulaire');
  });
});
