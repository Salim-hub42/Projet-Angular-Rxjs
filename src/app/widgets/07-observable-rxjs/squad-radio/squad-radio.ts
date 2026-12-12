import { Component, signal, inject, DestroyRef } from '@angular/core';
import { RadioEventKind, RadioLogEntry } from '../radio-log';
import { AsyncPipe, DatePipe } from '@angular/common';
import { Observable, Subscription, filter, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

const RADIO_MESSAGES = [
  'Escouade Alpha en position',
  'Contact visuel au nord',
  'RAS',
  'Demande de soutien',
  'RAS',
  'Tir sur position',
];

const MESSAGE_INTERVAL_MS = 1500;

@Component({
  imports: [DatePipe, AsyncPipe],
  selector: 'app-squad-radio',
  styleUrl: './squad-radio.scss',
  templateUrl: './squad-radio.html',
})
export class SquadRadio {
  protected readonly log = signal<RadioLogEntry[]>([]);
  protected readonly activeReceivers = signal(0);
  private nextLogId = 1;
  private nextReceiverId = 1;
  private subscriptions: Subscription[] = [];
  protected readonly jammed = signal(false);
  private destroyRef = inject(DestroyRef);

  protected readonly radio$ = new Observable<string>((subscriber) => {
    this.activeReceivers.update((value) => value + 1);
    let index = 0;
    console.log('émetteur allumé');

    const timerId = setInterval(() => {
      const message = RADIO_MESSAGES[index];
      if (index === 2 && this.jammed()) {
        subscriber.error(new Error('Brouillage sur la fréquence'));
        return;
      }
      console.log('envoi : ' + message);
      subscriber.next(message);
      index++;

      if (RADIO_MESSAGES.length === index) {
        subscriber.complete();
      }
    }, MESSAGE_INTERVAL_MS);

    return () => {
      clearInterval(timerId);
      this.activeReceivers.update((value) => value - 1);
      this.addLog('teardown', 'Émetteur éteint');
      console.log('émetteur éteint');
    };
  });

  private readonly filteredRadio$ = this.radio$.pipe(
    filter((word) => word !== 'RAS'),
    map((word) => word.toUpperCase()),
  );

  private readonly statusReport$ = new Observable<string>((subscriber) => {
    subscriber.next('Munition : ok');
    subscriber.next('Carburant : 60 %');
    subscriber.next('Moral : bon');
    subscriber.complete();
  });

  constructor() {
    this.addLog('info', 'Radio prête');
  }

  private listen(source$: Observable<string>): void {
    const receiverId = this.nextReceiverId++;
    this.addLog('subscribe', `Récepteur n°${receiverId} branché`);

    const subscription = source$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (message) => this.addLog('next', `R${receiverId} : ${message}`),
      error: (message) => this.addLog('error', `R${receiverId} : ${message}`),
      complete: () => this.addLog('complete', `R${receiverId} terminé`),
    });
    this.subscriptions.push(subscription);
  }

  protected connectReceiver(): void {
    this.listen(this.radio$);
  }

  protected connecteFilterdReceiver(): void {
    this.listen(this.filteredRadio$);
  }

  protected disconnectAll(): void {
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.subscriptions = [];
  }

  protected requestStatusReport(): void {
    this.addLog('info', 'Avant subscribe');
    this.statusReport$.subscribe({
      next: (message) => this.addLog('next', message),
      complete: () => this.addLog('complete', 'Rapport terminé'),
    });
    this.addLog('info', 'Après subscribe ');
  }

  private addLog(kind: RadioEventKind, text: string): void {
    const entry: RadioLogEntry = {
      id: this.nextLogId++,
      time: Date.now(),
      kind,
      text,
    };
    this.log.update((logs) => [...logs, entry]);
  }

  protected toggleJammed(): void {
    this.jammed.update((jammed) => !jammed);
  }

  protected clearLog(): void {
    this.log.set([]);
  }
}
