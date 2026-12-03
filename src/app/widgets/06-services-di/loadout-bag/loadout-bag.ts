import { Component, inject } from '@angular/core';
import { LoadoutStore } from '../loadout-store';

@Component({
  imports: [],
  selector: 'app-loadout-bag',
  styleUrl: './loadout-bag.scss',
  templateUrl: './loadout-bag.html',
})
export class LoadoutBag {
  protected readonly store = inject(LoadoutStore);
  protected readonly items = this.store.selectedItems;
}
