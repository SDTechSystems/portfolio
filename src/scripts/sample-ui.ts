import { $$ } from './demo-core';
/** Close buttons ([data-close]) and a click outside close every .sa-dialog. */
export function initSampleDialogs() {
  $$<HTMLDialogElement>('dialog.sa-dialog').forEach(d => {
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('mousedown', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  });
}
