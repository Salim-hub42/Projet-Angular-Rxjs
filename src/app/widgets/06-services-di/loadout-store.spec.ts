import { TestBed } from '@angular/core/testing';
import { LoadoutStore } from './loadout-store';
import { LOADOUT_CONFIG } from './loadout-config';

describe('LoadoutStore', () => {
  let service: LoadoutStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoadoutStore, { provide: LOADOUT_CONFIG, useValue: { maxWeight: 4 } }],
    });
    service = TestBed.inject(LoadoutStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should refuse an item that exceeds the max weight', () => {
    const gear = { id: 1, name: 'Gear 1', weight: 2 };
    const gear2 = { id: 2, name: 'Gear 2', weight: 3 };
    service.addItem(gear);
    service.addItem(gear2); // refusé : 3 kg ne rentrent pas dans les 2 kg restants
    expect(service.totalWeight()).toBe(2);
  });

  it('should display the correct sum of weights', () => {
    const gear1 = { id: 1, name: 'Gear 1', weight: 2 };
    const gear2 = { id: 2, name: 'Gear 2', weight: 1 };
    service.addItem(gear1);
    service.addItem(gear2);
    expect(service.totalWeight()).toBe(3);
  });
});
