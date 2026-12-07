import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadoutSummary } from './loadout-summary';
import { LoadoutStore } from '../loadout-store';
import { LOADOUT_CONFIG } from '../loadout-config';

describe('LoadoutSummary', () => {
  let component: LoadoutSummary;
  let fixture: ComponentFixture<LoadoutSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadoutSummary],
      // Le banc d'essai ne connaît pas les providers de la route : on y dépose le store et sa config
      providers: [LoadoutStore, { provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadoutSummary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
