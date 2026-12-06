import { computed, inject, Service, signal } from '@angular/core';
import { Gear } from './gear';
import { LOADOUT_CONFIG } from './loadout-config';
@Service({ autoProvided: false })
export class LoadoutStore {
  private readonly config = inject(LOADOUT_CONFIG);
  private readonly maxWeight = this.config.maxWeight;

  private readonly items = signal<Gear[]>([]);

  readonly selectedItems = this.items.asReadonly();

  readonly itemCount = computed(() => this.items().length);
  readonly totalWeight = computed(() => {
    return this.items().reduce((sum, gear) => sum + gear.weight, 0);
  });
  readonly remainingWeight = computed(() => this.maxWeight - this.totalWeight());
  readonly selectedIds = computed(() => {
    const ids = this.items().map((item) => item.id);
    return new Set(ids);
  });

  addItem(item: Gear): void {
    const isPresent = this.selectedIds().has(item.id);
    const isTooHeavy = item.weight > this.remainingWeight();
    if (isPresent) {
      return;
    }
    if (isTooHeavy) {
      return;
    }

    this.items.update((currentItems) => [...currentItems, item]);
  }

  removeItem(id: number): void {
    this.items.update((currentItems) => currentItems.filter((gear) => gear.id !== id));
  }

  clear(): void {
    this.items.set([]);
  }
}
