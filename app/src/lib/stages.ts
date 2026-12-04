import type { Processor, StageDef } from './types';

const detect: Processor = { id: 'detect', label: 'Detectar' };
const log: Processor = { id: 'log', label: 'Registrar log' };
const transform: Processor = { id: 'transform', label: 'Transformar' };
const write: Processor = { id: 'write', label: 'Escribir' };

export const STAGES: StageDef[] = [
  {
    id: 1,
    num: '01',
    title: 'Copiar archivo',
    hint: 'Pasos 3 y 4 · Ruta básica',
    procs: [detect, log, write],
  },
  {
    id: 2,
    num: '02',
    title: 'Transformar contenido',
    hint: 'Paso 5 · Texto completo a mayúsculas',
    procs: [detect, log, transform, write],
  },
  {
    id: 3,
    num: '03',
    title: 'Archivar y registrar',
    hint: 'Paso 6 · Ampliación opcional',
    procs: [
      detect,
      log,
      transform,
      write,
      { id: 'stamp', label: 'Log con fecha' },
      { id: 'archive', label: 'Archivar' },
    ],
  },
];
