import { Component } from '@angular/core';
import { GearCatalog } from '../gear-catalog/gear-catalog';
import { LoadoutBag } from '../loadout-bag/loadout-bag';

@Component({
  imports: [GearCatalog, LoadoutBag],
  selector: 'app-loadout-page',
  styleUrl: './loadout-page.scss',
  templateUrl: './loadout-page.html',
})
export default class LoadoutPage {}
