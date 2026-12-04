import type { NodeId } from '../lib/types';
import { $ } from './dom';

const FLIGHT_MS = 1500;
const PULSE_MS = 700;

export function pulse(id: NodeId) {
  const node = $(`node-${id}`);
  node.classList.add('pulse');
  setTimeout(() => node.classList.remove('pulse'), PULSE_MS);
}

export function setFlow(on: boolean) {
  ['link-input', 'link-camel'].forEach((id) => $(id).classList.toggle('flow', on));
}

export async function fly(from: NodeId, to: NodeId, label: string, sealed: boolean) {
  const token = $('token');
  const origin = $('pipeline').getBoundingClientRect();
  const center = (id: NodeId) => {
    const r = $(`node-${id}`).getBoundingClientRect();
    return { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 };
  };

  token.className = sealed ? 'token upper' : 'token';
  $('token-label').textContent = label;

  const a = center(from);
  const b = center(to);
  const at = (p: { x: number; y: number }, scale: number) =>
    `translate(${p.x - token.offsetWidth / 2}px, ${p.y - token.offsetHeight / 2}px) scale(${scale})`;

  await token.animate(
    [
      { transform: at(a, 0.6), opacity: 0 },
      { transform: at(a, 1), opacity: 1, offset: 0.15 },
      { transform: at(b, 1), opacity: 1, offset: 0.85 },
      { transform: at(b, 0.6), opacity: 0 },
    ],
    { duration: FLIGHT_MS, easing: 'cubic-bezier(.55,.05,.45,1)' },
  ).finished;

  pulse(to);
}
