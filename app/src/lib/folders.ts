import { DEFAULT_CSV } from './samples';
import type { FolderState, VirtualFile } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export const timestamp = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export const emptyState = (): FolderState => ({
  input: { name: 'ventas.csv', content: DEFAULT_CSV },
  output: [],
  archived: [],
  log: [],
  seen: [],
});

export function clearOutputs(state: FolderState) {
  state.output = [];
  state.archived = [];
  state.log = [];
  state.seen = [];
}

export function upsert(list: VirtualFile[], file: VirtualFile) {
  const i = list.findIndex((f) => f.name === file.name);
  if (i >= 0) list[i] = file;
  else list.push(file);
}
