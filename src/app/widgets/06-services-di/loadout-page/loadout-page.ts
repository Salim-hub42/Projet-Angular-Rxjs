import { Component } from '@angular/core';
import { SoldierLoadout } from '../soldier-loadout/soldier-loadout';

@Component({
  imports: [SoldierLoadout],
  selector: 'app-loadout-page',
  styleUrl: './loadout-page.scss',
  templateUrl: './loadout-page.html',
})
export default class LoadoutPage {}
