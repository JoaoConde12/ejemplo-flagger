import { clearOutputs, emptyState, timestamp } from '../lib/folders';
import { plan } from '../lib/simulation';
import type { StageId } from '../lib/types';
import { fly, pulse, setFlow } from './animation';
import { $, clearProcs, procElements, sleep } from './dom';
import { loadInput, readInput, renderFolders, renderStage, setStatus } from './render';
import { app } from './store';

const START_DELAY_MS = 350;
const QUIET_STEP_MS = 450;
const STEP_GAP_MS = 300;

function lock(on: boolean) {
  app.running = on;
  document.querySelectorAll<HTMLButtonElement>('.actions .btn, .stage').forEach((b) => (b.disabled = on));
}

export async function run() {
  if (app.running) return;

  readInput();
  const steps = plan(app.stage, app.state);
  const procs = procElements();
  let warned = false;

  clearProcs();
  lock(true);
  setStatus('running', 'Ejecutando');
  pulse('input');
  await sleep(START_DELAY_MS);

  for (const step of steps) {
    procs.filter((p) => p.classList.contains('on')).forEach((p) => p.classList.replace('on', 'done'));
    procs.find((p) => p.dataset.p === step.proc)?.classList.add('on');
    if (step.proc === 'detect') pulse('camel');

    if (step.fly) {
      setFlow(true);
      const sealed = app.stage >= 2 && step.proc !== 'detect';
      await fly(step.fly[0], step.fly[1], app.state.input.name, sealed);
      setFlow(false);
    } else {
      await sleep(QUIET_STEP_MS);
    }

    step.apply?.(app.state);
    if (step.line) {
      app.state.log.push(`${timestamp().slice(11)} ${step.line.level.padEnd(4)} ${step.line.msg}`);
      if (step.line.level !== 'INFO') warned = true;
    }
    renderFolders();
    await sleep(STEP_GAP_MS);
  }

  procs.forEach((p) => p.classList.replace('on', 'done'));
  setStatus(warned ? 'warn' : 'done', warned ? 'Completado con avisos' : 'Completado');
  lock(false);
}

export function reset() {
  if (app.running) return;
  app.state = emptyState();
  app.selectedOutput = '';
  loadInput();
  clearProcs();
  setStatus('idle', 'Preparado');
  renderFolders();
}

export function selectStage(stage: StageId) {
  if (app.running) return;
  app.stage = stage;
  clearOutputs(app.state);
  clearProcs();
  setStatus('idle', 'Preparado');
  renderStage();
  renderFolders();
}

export function runWith(name: string, content: string, setInput: (n: string, c: string) => void) {
  if (app.running) return;
  setInput(name, content);
  app.state.seen = app.state.seen.filter((n) => n !== name);
  renderFolders();
  return run();
}
