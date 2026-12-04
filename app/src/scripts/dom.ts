export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const countLabel = (n: number, singular: string, plural: string) => `${n} ${n === 1 ? singular : plural}`;

export const procElements = () => [...document.querySelectorAll<HTMLElement>('.proc')];

export const clearProcs = () => procElements().forEach((p) => p.classList.remove('on', 'done'));
