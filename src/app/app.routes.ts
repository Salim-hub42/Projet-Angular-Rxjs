import { Routes } from '@angular/router';
import { LOADOUT_CONFIG } from './widgets/06-services-di/loadout-config';
import { LoadoutStore } from './widgets/06-services-di/loadout-store';

export const routes: Routes = [
  {
    path: 'test-observable',
    loadComponent: () =>
      import('./tests/test-observable/test-observable').then((m) => m.TestObservable),
  },
  {
    path: 'test-component',
    loadComponent: () =>
      import('./tests/component-test-parent/component-test-parent').then(
        (m) => m.ComponentTestParent,
      ),
  },
  {
    path: '08-creation-rxjs',
    loadComponent: () =>
      import('./widgets/08-creation-rxjs/command-post/command-post').then((m) => m.CommandPost),
  },
  {
    path: '07-observable-rxjs',
    loadComponent: () =>
      import('./widgets/07-observable-rxjs/squad-radio/squad-radio').then((m) => m.SquadRadio),
  },
  {
    path: '06-services-di',
    loadComponent: () =>
      import('./widgets/06-services-di/loadout-page/loadout-page').then((m) => m.default),
    providers: [LoadoutStore, { provide: LOADOUT_CONFIG, useValue: { maxWeight: 10 } }],
  },
  {
    path: '05-directives-pipes',
    loadComponent: () =>
      import('./widgets/05-directives-pipes/armory/armory').then((m) => m.Armory),
  },
  {
    path: '04-communication',
    loadComponent: () =>
      import('./widgets/04-communication/squad-roster/squad-roster').then((m) => m.SquadRoster),
  },
  {
    path: '03-signals',
    loadComponent: () =>
      import('./widgets/03-signals/supply-depot/supply-depot').then((m) => m.SupplyDepot),
  },
  {
    path: '02-composants-templates',
    loadComponent: () =>
      import('./widgets/02-composants-templates/mission-board/mission-board').then(
        (m) => m.MissionBoard,
      ),
  },
  {
    path: '',
    loadComponent: () => import('./home/home-lab/home-lab').then((m) => m.HomeLab),
  },
];
