import { STAGES } from '../lib/stages';
import { $, countLabel, escapeHtml } from './dom';
import { app } from './store';

export type Status = 'idle' | 'running' | 'done' | 'warn';

const fileName = () => $<HTMLInputElement>('file-name');
const fileBody = () => $<HTMLTextAreaElement>('file-body');

export const currentStage = () => STAGES.find((s) => s.id === app.stage)!;

export function setStatus(status: Status, text: string) {
  const el = $('status');
  el.dataset.s = status;
  el.querySelector('span')!.textContent = text;
}

export function loadInput() {
  fileName().value = app.state.input.name;
  fileBody().value = app.state.input.content;
}

export function readInput() {
  app.state.input = {
    name: fileName().value.trim() || 'archivo.csv',
    content: fileBody().value,
  };
}

export function setInput(name: string, content: string) {
  fileName().value = name;
  fileBody().value = content;
}

export function renderStage() {
  const stage = currentStage();
  $('pipeline').dataset.stage = String(stage.id);
  $('procs').innerHTML = stage.procs.map((p) => `<span class="proc" data-p="${p.id}">${p.label}</span>`).join('');
  $('archive-panels').hidden = stage.id < 3;
  document.querySelectorAll<HTMLElement>('.stage').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.stage === String(stage.id)));
  });
}

function renderInput() {
  $('input-lines').textContent = countLabel(fileBody().value.split('\n').length, 'línea', 'líneas');
  $('input-sub').textContent = `exporta /input/${fileName().value || 'archivo'}`;
}

function renderOutput() {
  const { output } = app.state;
  const files = $('output-files');
  const view = $('output-view');

  $('output-sub').textContent = output.length ? countLabel(output.length, 'archivo listo', 'archivos listos') : 'vacía';

  if (!output.length) {
    files.innerHTML = '<span class="none">Ninguno todavía</span>';
    view.className = 'view empty';
    view.textContent = 'Pulsa «Ejecutar integración» para observar el resultado.';
    $('output-foot').textContent = 'La carpeta de salida está vacía';
    $('output-lines').textContent = '—';
    return;
  }

  if (!output.some((f) => f.name === app.selectedOutput)) app.selectedOutput = output[0].name;
  files.innerHTML = output
    .map((f) => `<button class="chip-file" data-file="${escapeHtml(f.name)}" aria-pressed="${f.name === app.selectedOutput}">${escapeHtml(f.name)}</button>`)
    .join('');

  const selected = output.find((f) => f.name === app.selectedOutput)!;
  view.className = 'view';
  view.innerHTML = selected.content
    .split('\n')
    .map((line, i) => `<span class="ln">${i + 1}</span>${escapeHtml(line) || ' '}`)
    .join('\n');
  $('output-foot').textContent = `output/${selected.name} · escrito por Camel`;
  $('output-lines').textContent = countLabel(selected.content.split('\n').length, 'línea', 'líneas');
}

function renderLog() {
  const view = $('log-view');
  const { log } = app.state;
  view.className = log.length ? 'view compact lines' : 'view compact lines empty';
  view.textContent = log.length ? log.join('\n') : 'El registro aún está vacío.';
  view.scrollTop = view.scrollHeight;
}

function renderArchive() {
  const { archived } = app.state;
  const archiveView = $('archive-view');

  $('archive-sub').textContent = archived.length ? countLabel(archived.length, 'archivo', 'archivos') : 'sin archivos';
  archiveView.className = archived.length ? 'view compact' : 'view compact empty';
  archiveView.textContent = archived.length
    ? archived.map((f) => `# ${f.name}\n${f.content}`).join('\n\n')
    : 'Aún no hay archivos archivados.';
}

export function renderFolders() {
  renderInput();
  renderOutput();
  renderLog();
  renderArchive();
}
