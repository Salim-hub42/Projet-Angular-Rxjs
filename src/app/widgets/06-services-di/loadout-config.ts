import { InjectionToken } from '@angular/core';

export interface LoadoutConfig {
  maxWeight: number;
}

export const LOADOUT_CONFIG = new InjectionToken<LoadoutConfig>('LOADOUT_CONFIG', {
  providedIn: 'root',
  factory: () => ({ maxWeight: 15 }),
});
