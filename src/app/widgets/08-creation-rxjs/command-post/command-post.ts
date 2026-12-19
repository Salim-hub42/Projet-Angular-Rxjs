import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CommandLogEntry, RxjsFunction } from '../command-log';
import { DatePipe } from '@angular/common';
import { from, map, Observable, of, Subscription } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface Supply {
  label: string;
  quantity: number;
}

const SUPPLY_CRATES: Supply[] = [
  { label: 'Trousse de soins', quantity: 5 },
  { label: 'Grenades tactiques', quantity: 3 },
  { label: 'Explosif C4', quantity: 6 },
];

const ORDERS_DELAY_MS = 2000;

function requestOrders(): Promise<string> {
  console.log('[QG] ordres en préparation');
  return new Promise((resolve) => {
    setTimeout(() => resolve('Prendre la colline 402'), ORDERS_DELAY_MS);
  });
}

@Component({
  imports: [DatePipe],
  selector: 'app-command-post',
  styleUrl: './command-post.scss',
  templateUrl: './command-post.html',
})
export class CommandPost {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly log = signal<CommandLogEntry[]>([]);
  private nextLogId = 1;

  private watch<T>(source: RxjsFunction, source$: Observable<T>): Subscription {
    const subscription = source$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (value) => this.write(source, `next : ${value}`),
      error: (err: Error) => this.write(source, `error : ${err.message}`),
      complete: () => this.write(source, 'complete'),
    });
    return subscription;
  }

  protected displaySoldiersName(): void {
    this.watch('of', of('Salim', 'Tommy', 'Graphy', 'Tonton'));
  }

  protected checkInventory(): void {
    this.watch(
      'from',
      from(SUPPLY_CRATES).pipe(map((supply) => `${supply.label} : ${supply.quantity}`)),
    );
  }

  private write(source: RxjsFunction, text: string): void {
    const entry: CommandLogEntry = {
      id: this.nextLogId++,
      time: Date.now(),
      source,
      text,
    };
    this.log.update((logs) => [...logs, entry]);
  }

  protected clearLog(): void {
    this.log.set([]);
  }

  protected watchPromise(): void {
    this.watch('from', from(requestOrders()));
  }
}
