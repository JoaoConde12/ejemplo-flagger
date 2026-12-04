import { emptyState } from '../lib/folders';
import type { StageId } from '../lib/types';

export const app = {
  stage: 1 as StageId,
  state: emptyState(),
  running: false,
  selectedOutput: '',
};
