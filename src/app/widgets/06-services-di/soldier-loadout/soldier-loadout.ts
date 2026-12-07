import { Component, input } from '@angular/core';
import { LoadoutBag } from '../loadout-bag/loadout-bag';
import { GearCatalog } from '../gear-catalog/gear-catalog';
import { LoadoutSummary } from '../loadout-summary/loadout-summary';
import { LoadoutStore } from '../loadout-store';

@Component({
  imports: [LoadoutSummary, GearCatalog, LoadoutBag],
  providers: [LoadoutStore],
  selector: 'app-soldier-loadout',
  styleUrl: './soldier-loadout.scss',
  templateUrl: './soldier-loadout.html',
})
export class SoldierLoadout {
  readonly soldierName = input.required<string>();
}
