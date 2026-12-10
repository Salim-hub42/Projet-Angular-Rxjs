import { Component, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';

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

  private activeStrikes: Subscription[] = [];

  private readonly strike$ = new Observable<number>((subscriber) => {
    let remaining = STRIKE_COUNTDOWN;

    const timerId = setInterval(() => {
      subscriber.next(remaining);
      remaining--;
      if (remaining === 0) {
        subscriber.complete();
      }
    }, TICK_MS);
    return () => {
      clearInterval(timerId);
      this.write('Canons au repos');
    };
  });

  private write(newText: string): void {
    this.lines.update((previous) => [...previous, newText]);
  }

  protected requestStrike(): void {
    this.write('Frappe demandée');
    const strike = this.strike$.subscribe({
      next: (remainTime) => this.write(`Impact sur zone dans : ${remainTime}`),
      complete: () => this.write('💥 Impact !'),
    });
    this.activeStrikes.push(strike);
  }

  protected cancelStrikes(): void {
    this.write('Frappe annulée');
    for (const strike of this.activeStrikes) {
      strike.unsubscribe();
    }
    this.activeStrikes = [];
  }
}
