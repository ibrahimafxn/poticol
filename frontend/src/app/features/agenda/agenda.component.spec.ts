import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AgendaComponent } from './agenda.component';
import { AgendaApiService, Evenement } from '../../core/services/agenda-api.service';
import { SectionsApiService } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { AgendaBadgeService } from '../../core/services/agenda-badge.service';
import { TranslationService } from '../../core/services/translation.service';

const EVENEMENTS: Evenement[] = [
  {
    _id: 'ev1',
    ecoleId: 'e1',
    titre: 'Réunion parents',
    type: 'REUNION',
    dateDebut: '2025-11-10T09:00:00Z',
    dateFin: '2025-11-10T10:00:00Z',
    destinataires: 'ecole',
    visibleParents: true,
  },
  {
    _id: 'ev2',
    ecoleId: 'e1',
    titre: 'Sortie piscine',
    type: 'SORTIE',
    dateDebut: '2025-11-17T08:00:00Z',
    dateFin: '2025-11-17T16:00:00Z',
    destinataires: 'ecole',
    visibleParents: true,
  },
];

describe('AgendaComponent', () => {
  let agendaApi: { getByEcole: jest.Mock; create: jest.Mock; update: jest.Mock; remove: jest.Mock };
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    agendaApi = {
      getByEcole: jest.fn().mockReturnValue(of([])),
      create: jest.fn().mockReturnValue(of({})),
      update: jest.fn().mockReturnValue(of({})),
      remove: jest.fn().mockReturnValue(of({})),
    };
    authService = {
      currentUser: jest.fn().mockReturnValue({ ecoleId: 'e1', userId: 'u1', roles: ['DIRECTEUR'] }),
      hasRole: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [AgendaComponent],
      providers: [
        provideRouter([]),
        { provide: AgendaApiService, useValue: agendaApi },
        {
          provide: SectionsApiService,
          useValue: { getByEcole: jest.fn().mockReturnValue(of([])) },
        },
        { provide: AuthService, useValue: authService },
        { provide: ConfirmService, useValue: { confirm: jest.fn().mockResolvedValue(true) } },
        { provide: AgendaBadgeService, useValue: { refresh: jest.fn() } },
        { provide: TranslationService, useValue: { t: (k: string) => k } },
      ],
    }).compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(AgendaComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('charge les événements au démarrage', () => {
    agendaApi.getByEcole.mockReturnValue(of(EVENEMENTS));
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    expect(agendaApi.getByEcole).toHaveBeenCalledWith('e1');
    expect(fixture.componentInstance.evenements()).toEqual(EVENEMENTS);
  });

  it('evenementsFiltres filtre par type', () => {
    agendaApi.getByEcole.mockReturnValue(of(EVENEMENTS));
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    fixture.componentInstance.filterType.set('REUNION');
    const result = fixture.componentInstance.evenementsFiltres();
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('REUNION');
  });

  it('evenementsFiltres filtre par texte', () => {
    agendaApi.getByEcole.mockReturnValue(of(EVENEMENTS));
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    fixture.componentInstance.searchQuery.set('piscine');
    const result = fixture.componentInstance.evenementsFiltres();
    expect(result).toHaveLength(1);
    expect(result[0].titre).toBe('Sortie piscine');
  });

  it('evenementsParSemaine groupe par semaine', () => {
    agendaApi.getByEcole.mockReturnValue(of(EVENEMENTS));
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    const groups = fixture.componentInstance.evenementsParSemaine();
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.every((g) => Array.isArray(g.items))).toBe(true);
  });

  it('applique un modèle de publication intelligent', () => {
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const template = component.agendaTemplates[0];
    component.applyTemplate(template);

    expect(component.type()).toBe(template.type);
    expect(component.titre()).toBe(template.title);
    expect(component.description()).toContain('📅');
    expect(component.description()).toContain('🎯');
  });

  it('affiche une erreur si le chargement échoue', () => {
    agendaApi.getByEcole.mockReturnValue(throwError(() => new Error('500')));
    const fixture = TestBed.createComponent(AgendaComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toBe("Impossible de charger l'agenda.");
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
