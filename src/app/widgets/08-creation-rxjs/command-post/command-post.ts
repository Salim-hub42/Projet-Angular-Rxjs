import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CommandLogEntry, RxjsFunction } from '../command-log';
import { DatePipe } from '@angular/common';
import { Observable, of, Subscription } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

const SQUAD = ['Salim', 'Tommy', 'Graphy', 'Tonton'];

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
}
