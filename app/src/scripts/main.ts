import { TXT_FILE } from '../lib/samples';
import { $ } from './dom';
import { loadInput, renderFolders, renderStage, setInput } from './render';
import { reset, run, runWith, selectStage } from './runner';
import { app } from './store';
import type { StageId } from '../lib/types';

document.querySelectorAll<HTMLButtonElement>('.stage').forEach((button) => {
  button.addEventListener('click', () => selectStage(Number(button.dataset.stage) as StageId));
});

$('run').addEventListener('click', run);
$('reset').addEventListener('click', reset);
$('try-txt').addEventListener('click', () => runWith(TXT_FILE.name, TXT_FILE.content, setInput));

[$('file-name'), $('file-body')].forEach((el) => el.addEventListener('input', renderFolders));

$('output-files').addEventListener('click', (e) => {
  const chip = (e.target as HTMLElement).closest<HTMLElement>('[data-file]');
  if (!chip) return;
  app.selectedOutput = chip.dataset.file!;
  renderFolders();
});

loadInput();
renderStage();
renderFolders();
