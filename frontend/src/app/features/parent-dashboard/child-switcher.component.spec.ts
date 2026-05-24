import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChildSwitcherComponent } from './child-switcher.component';
import { Eleve } from '../../core/services/eleves-api.service';

const ENFANTS: Eleve[] = [
  {
    _id: 'child-a',
    ecoleId: 'ecole-1',
    prenom: 'Awa',
    nom: 'Diallo',
    dateNaissance: '2020-01-01',
    genre: 'Fille',
    actif: true,
    inscritCantine: false,
    nationalite: 'CI',
  },
  {
    _id: 'child-b',
    ecoleId: 'ecole-1',
    prenom: 'Yao',
    nom: 'Kouame',
    dateNaissance: '2019-01-01',
    genre: 'Garçon',
    actif: true,
    inscritCantine: false,
    nationalite: 'CI',
  },
];

describe('ChildSwitcherComponent', () => {
  let fixture: ComponentFixture<ChildSwitcherComponent>;
  let component: ChildSwitcherComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChildSwitcherComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChildSwitcherComponent);
    component = fixture.componentInstance;
    component.enfants = ENFANTS;
    component.selectedChildId = 'child-a';
    component.badges = { 'child-b': 3 };
    fixture.detectChanges();
  });

  it('affiche les enfants et le badge de notification', () => {
    const buttons = fixture.debugElement.queryAll(By.css('.p-chip'));
    expect(buttons).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('Awa');
    expect(fixture.nativeElement.textContent).toContain('Yao');
    expect(fixture.nativeElement.textContent).toContain('3');
  });

  it('émet le nouvel enfant sélectionné', () => {
    const emitSpy = jest.spyOn(component.selectedChildIdChange, 'emit');
    const buttons = fixture.debugElement.queryAll(By.css('.p-chip'));

    buttons[1].nativeElement.click();

    expect(emitSpy).toHaveBeenCalledWith('child-b');
  });
});
