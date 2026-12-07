import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadoutBag } from './loadout-bag';
import { LoadoutStore } from '../loadout-store';
import { LOADOUT_CONFIG } from '../loadout-config';

describe('LoadoutBag', () => {
  let component: LoadoutBag;
  let fixture: ComponentFixture<LoadoutBag>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadoutBag],
      // Le banc d'essai ne connaît pas les providers de la route : on y dépose le store et sa config
      providers: [LoadoutStore, { provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadoutBag);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
