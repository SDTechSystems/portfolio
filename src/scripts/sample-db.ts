// Small example database for the sample websites (/muestras/). Rows live only in the visitor's
// browser (localStorage): nothing is sent. A real project would use a server and a real database.
export type Row = { id: string };
export type Table<T extends Row> = {
  /** Every row, read fresh so two open tabs agree. */
  all(): T[];
  /** False when the browser could not store it (storage blocked or full). */
  save(row: T): boolean;
  remove(id: string): boolean;
  /** Back to the sample rows. */
  reset(): void;
};
/**
 * `valid` protects the page from old or damaged data: if anything stored does not pass it (or the
 * version changed), the table starts again from `seed`. Without localStorage it works in memory.
 */
export function openTable<T extends Row>(key: string, version: number, seed: () => T[], valid: (row: any) => boolean): Table<T> {
  const name = `sd-muestra:${key}`;
  let memory: T[] | undefined;
  const write = (rows: T[]) => {
    memory = rows;
    try { localStorage.setItem(name, JSON.stringify({ version, rows })); return true; } catch { return false; /* storage blocked or full: memory only */ }
  };
  const read = (): T[] => {
    try {
      const raw = localStorage.getItem(name);
      if (raw) {
        const data = JSON.parse(raw);
        if (data?.version === version && Array.isArray(data.rows) && data.rows.every((r: any) => r && typeof r.id === 'string' && valid(r))) return data.rows;
      } else if (memory) return memory;
    } catch { if (memory) return memory; }
    const rows = seed();
    write(rows);
    return rows;
  };
  return {
    all: read,
    save(row) { const rows = read(), i = rows.findIndex(r => r.id === row.id); if (i < 0) rows.push(row); else rows[i] = row; return write(rows); },
    remove(id) { return write(read().filter(r => r.id !== id)); },
    reset() { write(seed()); },
  };
}
/** Runs `render` when another tab changes the sample data. */
export const onOtherTab = (render: () => void) => addEventListener('storage', e => { if (e.key?.startsWith('sd-muestra:') || e.key === null) render(); });
export const isCount = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
export const isText = (s: unknown) => typeof s === 'string';
export const cop = (n: number) => '$' + n.toLocaleString('es-CO');
/** Local calendar date as YYYY-MM-DD, `days` from today. */
export const isoDay = (days = 0, from = new Date()) => {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const isIsoDay = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
