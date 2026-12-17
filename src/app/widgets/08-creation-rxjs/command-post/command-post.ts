import { Component, signal } from '@angular/core';
import { CommandLogEntry, RxjsFunction } from '../command-log';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-command-post',
  styleUrl: './command-post.scss',
  templateUrl: './command-post.html',
})
export class CommandPost {
  protected readonly log = signal<CommandLogEntry[]>([]);
  private nextLogId = 1;

  constructor() {
    this.write('of', 'test 1');
    this.write('from', 'test 2');
    this.write('interval', 'test 3');
    this.write('throwError', 'test 4');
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
