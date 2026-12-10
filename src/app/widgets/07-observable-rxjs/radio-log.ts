export type RadioEventKind = 'subscribe' | 'next' | 'error' | 'complete' | 'teardown' | 'info';

export interface RadioLogEntry {
  id: number;
  time: number;
  kind: RadioEventKind;
  text: string;
}
