export const icons = {
  scroll: '<path d="M8 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M8 4a3 3 0 0 0-3 3v1h6V7a3 3 0 0 0-3-3z"/><path d="M5 8v10a3 3 0 0 0 6 0"/><path d="M13 9h4M13 13h4"/>',
  pylon: '<path d="M3 20h18"/><path d="M4.5 20L6.5 5h4l1.5 15"/><path d="M19.5 20l-2-15h-4L12 20"/><path d="M10.5 5h3"/><path d="M12 12v8"/>',
  amphora: '<path d="M9 3h6"/><path d="M10 3v3c-3 1.2-5 4-5 8 0 4 3 7 7 7s7-3 7-7c0-4-2-6.8-5-8V3"/><path d="M5.5 12h13"/>',
  pyramid: '<path d="M12 3L3 20h18z"/><path d="M12 3v17"/><path d="M7.5 12h9"/>',
  tablet: '<path d="M6 4h9a3 3 0 0 1 3 3v13H9a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  chest: '<path d="M4 11h16v9H4z"/><path d="M4 11a8 6 0 0 1 16 0"/><path d="M12 14v3"/>',
  ankh: '<ellipse cx="12" cy="7" rx="3.5" ry="4.5"/><path d="M12 11.5V21M6.5 14.5h11"/>',
} as const;

export type IconName = keyof typeof icons;
