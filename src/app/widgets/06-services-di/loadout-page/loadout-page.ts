import { Component } from '@angular/core';
import { GearCatalog } from '../gear-catalog/gear-catalog';

@Component({
  imports: [GearCatalog],
  selector: 'app-loadout-page',
  styleUrl: './loadout-page.scss',
  templateUrl: './loadout-page.html',
})
export default class LoadoutPage {}
