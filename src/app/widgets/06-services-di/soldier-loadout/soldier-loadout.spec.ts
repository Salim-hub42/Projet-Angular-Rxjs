import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoldierLoadout } from './soldier-loadout';
import { LOADOUT_CONFIG } from '../loadout-config';

describe('SoldierLoadout', () => {
  let component: SoldierLoadout;
  let fixture: ComponentFixture<SoldierLoadout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoldierLoadout],
      // Le store est fourni par SoldierLoadout lui-même ; il ne manque que sa config (fournie par
      // la route dans l'application, absente du banc d'essai)
      providers: [{ provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
    }).compileComponents();

    fixture = TestBed.createComponent(SoldierLoadout);
    // soldierName est un input requis : sans valeur, le test échouerait avec NG0950
    fixture.componentRef.setInput('soldierName', 'Kira');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
