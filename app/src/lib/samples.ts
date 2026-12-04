import type { VirtualFile } from './types';

export const DEFAULT_CSV = 'id,producto,cantidad,precio\n1,Monitor,2,150\n2,Teclado,5,25\n3,Mouse,3,15';

export const TXT_FILE: VirtualFile = {
  name: 'notas.txt',
  content: 'Recordatorio: este archivo no es una exportación de ventas.\nNo debería llegar al sistema de inventario.',
};
