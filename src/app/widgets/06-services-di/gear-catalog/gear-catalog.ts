import { Component, inject } from '@angular/core';
import { LoadoutStore } from '../loadout-store';
import { GEAR_CATALOG } from '../gear';
import { DecimalPipe } from '@angular/common';

@Component({
  imports: [DecimalPipe],
  selector: 'app-gear-catalog',
  styleUrl: './gear-catalog.scss',
  templateUrl: './gear-catalog.html',
})
export class GearCatalog {
  protected readonly store = inject(LoadoutStore);
  protected readonly catalog = GEAR_CATALOG;
}
