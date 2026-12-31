/** The chat is downloaded when somebody opens it. Until then its form waits: what they send stays in the field.
    Returns what to call when the chat is ready, which sends it. */
export function holdForm(form: HTMLFormElement) {
  let ready = false, sent = false;
  form.addEventListener('submit', e => { e.preventDefault(); if (!ready) sent = true; });
  return () => { ready = true; if (sent) { sent = false; form.requestSubmit(); } };
}

/** Phones and tablets: there, focusing the field opens the keyboard, so it only opens when the visitor touches it. */
export const byTouch = matchMedia('(hover:none) and (pointer:coarse)');
/** Gives the focus to the field, or to the conversation where that would open the keyboard. */
export const focusChat = (chat: HTMLElement) => chat.querySelector<HTMLElement>(byTouch.matches ? '.cb-log' : 'input')!.focus({ preventScroll: true });

/** The keyboard of a phone covers the page instead of making it shorter. While the chat covers the screen, it takes the
    part that can be seen, so that the field stays above the keyboard. */
export function aboveKeyboard(chat: HTMLDialogElement) {
  const seen = window.visualViewport; if (!seen) return;
  const log = chat.querySelector<HTMLElement>('.cb-log')!;
  const fit = () => {
    const on = chat.open && chat.matches(':modal') && seen.scale < 1.02, keys = on && document.documentElement.clientHeight - seen.height > 120, was = chat.classList.contains('has-keys');
    if (on) { chat.style.setProperty('--seen-top', `${seen.offsetTop}px`); chat.style.setProperty('--seen-height', `${seen.height}px`); }
    else { chat.style.removeProperty('--seen-top'); chat.style.removeProperty('--seen-height'); }
    chat.classList.toggle('has-keys', keys);
    if (keys === was) return;
    const field = document.activeElement; if (field && log.contains(field) && field !== log) field.scrollIntoView({ block: 'nearest' }); else log.scrollTop = log.scrollHeight;
  };
  seen.addEventListener('resize', fit); seen.addEventListener('scroll', fit);
  chat.addEventListener('close', fit);
}
