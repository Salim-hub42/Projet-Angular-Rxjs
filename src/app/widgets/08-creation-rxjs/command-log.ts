export type RxjsFunction =
  | 'of'
  | 'from'
  | 'fromEvent'
  | 'interval'
  | 'timer'
  | 'EMPTY'
  | 'throwError'
  | 'firstValueFrom'
  | 'lastValueFrom';
export interface CommandLogEntry {
  id: number;
  time: number;
  source: RxjsFunction;
  text: string;
}
