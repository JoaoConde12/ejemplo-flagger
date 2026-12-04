import { timestamp, upsert } from './folders';
import type { FolderState, LogLevel, Step, StageId } from './types';

const isCsv = (name: string) => name.toLowerCase().endsWith('.csv');

const single = (level: LogLevel, msg: string): Step[] => [{ proc: 'detect', line: { level, msg } }];

export function plan(stage: StageId, state: FolderState): Step[] {
  const file = state.input;
  const info = (msg: string) => ({ level: 'INFO' as const, msg });

  if (!isCsv(file.name)) {
    return single('WARN', `${file.name} ignorado: la ruta solo lee archivos .csv (include=.*\\.csv), no se procesa ni llega a output.`);
  }

  if (state.seen.includes(file.name)) {
    return single('NOTE', `Sin archivos nuevos: ${file.name} ya fue procesado (noop=true usa un repositorio idempotente en memoria). Pulsa «Reiniciar» para reiniciar el contexto Camel.`);
  }

  let body = file.content;
  const steps: Step[] = [
    {
      proc: 'detect',
      fly: ['input', 'camel'],
      line: info(`Archivo detectado en input: ${file.name} (${file.content.length} bytes)`),
      apply: (s) => s.seen.push(file.name),
    },
    { proc: 'log', line: info(`Procesando archivo: ${file.name}`) },
  ];

  if (stage >= 2) {
    body = body.toUpperCase();
    steps.push({
      proc: 'transform',
      line: info(`Transformación: body.toUpperCase() aplicada (${body.split('\n').length} líneas)`),
    });
  }

  steps.push({
    proc: 'write',
    fly: ['camel', 'output'],
    line: info(`Archivo escrito en output/${file.name}`),
    apply: (s) => upsert(s.output, { name: file.name, content: body }),
  });

  if (stage === 3) {
    const time = timestamp();
    steps.push(
      {
        proc: 'stamp',
        fly: ['camel', 'logs'],
        line: info(`[${time}] ${file.name} → output`),
      },
      {
        proc: 'archive',
        fly: ['output', 'archived'],
        line: info(`Archivado: ${file.name}`),
        apply: (s) => upsert(s.archived, { name: file.name, content: body }),
      },
    );
  }

  return steps;
}
