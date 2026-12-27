// Asks the service in worker/ for help. Every function returns nothing when it fails, takes too long or the free quota
// of the day is over, and then the chats go on with their prepared answers.
import { chatService } from '../../data/chatbots/service';
import type { Hint } from './engine';

export type Said = { role: 'user' | 'assistant'; text: string };
export type Reply = { text: string; options: string[]; link: string; close: 'no' | 'listo' | 'duda' };
export type Summary = { business: string; need: string; details: string[]; open: string[] };

// After a refusal it is not asked again for a while: the visitor should not wait for something that will not come.
const pause = { until: 0 };
async function post<T>(path: string, body: unknown, limit: number): Promise<T | undefined> {
  if (Date.now() < pause.until) return;
  try {
    const answer = await fetch(chatService + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(limit), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (answer.ok) return await answer.json();
    const { error } = await answer.json().catch(() => ({}));
    pause.until = Date.now() + (error === 'quota' ? 15 * 60e3 : 20e3);
  } catch { pause.until = Date.now() + 20e3; }
}
/** What a message to a sample business is about. */
export const interpret = (slug: string, text: string, before: string) => post<Hint>('/interpretar', { slug, text, before }, 3500);
/** Answer of the SD Tech Systems assistant. */
export const answer = (lang: string, messages: Said[]) => post<Reply>('/asistente', { lang, messages: messages.slice(-12) }, 22e3);
export const summarize = async (lang: string, messages: Said[]) => (await post<{ summary: Summary }>('/asistente', { lang, messages: messages.slice(-12), summary: true }, 15e3))?.summary;
