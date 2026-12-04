export type StageId = 1 | 2 | 3;
export type ProcId = 'detect' | 'log' | 'transform' | 'write' | 'stamp' | 'archive';
export type LogLevel = 'INFO' | 'WARN' | 'NOTE';
export type NodeId = 'input' | 'camel' | 'output' | 'archived' | 'logs';

export interface VirtualFile {
  name: string;
  content: string;
}

export interface FolderState {
  input: VirtualFile;
  output: VirtualFile[];
  archived: VirtualFile[];
  log: string[];
  seen: string[];
}

export interface LogLine {
  level: LogLevel;
  msg: string;
}

export interface Step {
  proc: ProcId | null;
  line?: LogLine;
  fly?: [NodeId, NodeId];
  apply?: (state: FolderState) => void;
}

export interface Processor {
  id: ProcId;
  label: string;
}

export interface StageDef {
  id: StageId;
  num: string;
  title: string;
  hint: string;
  procs: Processor[];
}
