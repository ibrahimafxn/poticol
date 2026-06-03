import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ParametresEcoleComponent } from './parametres-ecole.component';
import { SchoolsApiService } from '../../core/services/schools-api.service';
import { AuthService } from '../../core/auth/auth.service';

describe('ParametresEcoleComponent', () => {
  let fixture: ComponentFixture<ParametresEcoleComponent>;
  let component: ParametresEcoleComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParametresEcoleComponent],
      providers: [
        {
          provide: SchoolsApiService,
          useValue: {
            getMonEcole: jest.fn().mockReturnValue(
              of({
                _id: 'school-1',
                nom: 'École Test',
                ville: 'Abidjan',
                pays: 'CI',
                typeEtablissement: 'college',
                adminEmail: 'admin@test.ci',
                statut: 'active',
                devise: 'XOF',
                telephone: null,
                adresse: null,
                typeGestion: 'public',
              }),
            ),
            updateMonEcole: jest.fn(),
          },
        },
        {
          provide: AuthService,
          useValue: {},
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ParametresEcoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('pré-remplit le formulaire avec typeEtablissement et typeGestion', () => {
    expect(component.form().typeEtablissement).toBe('college');
    expect(component.form().typeGestion).toBe('public');
  });
});
