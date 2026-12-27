// Daily budget of free AI. When it ends the chats go on with their prepared answers and nothing is charged.
import { DurableObject } from 'cloudflare:workers';

/** Neurons a day for each use. The account has 10,000 free ones, shared with its other projects. */
export const BUDGET = { bots: 4000, asistente: 4000 } as const;
/** Most of a budget that one visitor may spend in a day, so that nobody empties it for the rest. */
export const SHARE = { bots: 600, asistente: 900 } as const;
export type Use = keyof typeof BUDGET;

export class Quota extends DurableObject {
  constructor(state: DurableObjectState, env: unknown) {
    super(state, env as never);
    this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS spent (day TEXT, who TEXT, neurons REAL, PRIMARY KEY (day, who)); CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, value TEXT)');
  }
  private today() { return new Date().toISOString().slice(0, 10); }
  /** Visitors are told apart by a mark that cannot be turned back into their address, and that changes every day. */
  private async mark(ip: string, day: string) {
    const sql = this.ctx.storage.sql;
    let salt = sql.exec<{ value: string }>('SELECT value FROM salt WHERE day = ?', day).toArray()[0]?.value;
    if (!salt) {
      salt = crypto.randomUUID();
      // A new day: nothing of the one before is kept.
      sql.exec('DELETE FROM spent WHERE day <> ?', day); sql.exec('DELETE FROM salt'); sql.exec('INSERT INTO salt VALUES (?, ?)', day, salt);
    }
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip)));
    return [...hash.slice(0, 12)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  private add(day: string, who: string, neurons: number) {
    this.ctx.storage.sql.exec('INSERT INTO spent VALUES (?, ?, ?) ON CONFLICT (day, who) DO UPDATE SET neurons = max(0, neurons + excluded.neurons)', day, who, neurons);
  }
  private spent(day: string, who: string) { return this.ctx.storage.sql.exec<{ neurons: number }>('SELECT neurons FROM spent WHERE day = ? AND who = ?', day, who).toArray()[0]?.neurons ?? 0; }
  /** Sets aside what a question may cost. Returns a ticket to correct it later, or nothing when there is none left. */
  async take(use: Use, ip: string, neurons: number) {
    const day = this.today(), who = `${use}:${await this.mark(ip, day)}`;
    if (this.spent(day, use) + neurons > BUDGET[use] || this.spent(day, who) + neurons > SHARE[use]) return null;
    this.add(day, use, neurons); this.add(day, who, neurons);
    return { day, who };
  }
  /** Changes what was set aside for what it really cost. */
  async settle(use: Use, ticket: { day: string; who: string }, difference: number) {
    if (ticket.day !== this.today()) return;
    this.add(ticket.day, use, difference); this.add(ticket.day, ticket.who, difference);
  }
}
