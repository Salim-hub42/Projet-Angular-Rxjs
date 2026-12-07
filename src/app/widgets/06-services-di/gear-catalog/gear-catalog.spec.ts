import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GearCatalog } from './gear-catalog';
import { LoadoutStore } from '../loadout-store';
import { LOADOUT_CONFIG } from '../loadout-config';

describe('GearCatalog', () => {
  let component: GearCatalog;
  let fixture: ComponentFixture<GearCatalog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GearCatalog],
      // Le banc d'essai ne connaît pas les providers de la route : on y dépose le store et sa config
      providers: [LoadoutStore, { provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
    }).compileComponents();

    fixture = TestBed.createComponent(GearCatalog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
