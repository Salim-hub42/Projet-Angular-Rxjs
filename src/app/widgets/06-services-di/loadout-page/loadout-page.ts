import { Component } from '@angular/core';
import { GearCatalog } from '../gear-catalog/gear-catalog';
import { LoadoutBag } from '../loadout-bag/loadout-bag';
import { LoadoutSummary } from '../loadout-summary/loadout-summary';

@Component({
  imports: [GearCatalog, LoadoutBag, LoadoutSummary],
  selector: 'app-loadout-page',
  styleUrl: './loadout-page.scss',
  templateUrl: './loadout-page.html',
})
export default class LoadoutPage {}
