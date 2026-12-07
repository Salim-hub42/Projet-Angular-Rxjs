import { ComponentFixture, TestBed } from '@angular/core/testing';
import LoadoutPage from './loadout-page';
import { LOADOUT_CONFIG } from '../loadout-config';

describe('LoadoutPage', () => {
  let component: LoadoutPage;
  let fixture: ComponentFixture<LoadoutPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadoutPage],
      // Chaque SoldierLoadout de la page fournit son propre store ; il ne manque que la config
      // (fournie par la route dans l'application, absente du banc d'essai)
      providers: [{ provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadoutPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
