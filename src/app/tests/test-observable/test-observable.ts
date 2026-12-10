import { Component, signal } from '@angular/core';

const STRIKE_COUNTDOWN = 5;
const TICK_MS = 1000;

@Component({
  imports: [],
  selector: 'app-test-observable',
  styleUrl: './test-observable.scss',
  templateUrl: './test-observable.html',
})
export class TestObservable {
  protected readonly lines = signal<string[]>([]);

  private write(newText: string): void {
    this.lines.update((previous) => [...previous, newText]);
  }
}
