import { Component, computed, inject } from '@angular/core';
import { LoadoutStore } from '../loadout-store';
import { DecimalPipe } from '@angular/common';

@Component({
  imports: [DecimalPipe],
  selector: 'app-loadout-summary',
  styleUrl: './loadout-summary.scss',
  templateUrl: './loadout-summary.html',
})
export class LoadoutSummary {
  protected readonly store = inject(LoadoutStore);

  // Le mot « objet » au singulier ou au pluriel. En français, 0 et 1 sont au singulier
  // (« 0 objet », « 1 objet »), le pluriel commence à 2. C'est un computed : il se recalcule
  // tout seul quand itemCount change, et le template reste simple
  protected readonly itemLabel = computed(() => (this.store.itemCount() > 1 ? 'objets' : 'objet'));
}
