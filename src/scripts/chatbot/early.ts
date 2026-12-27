/** The chat is downloaded when somebody opens it. Until then its form waits: what they send stays in the field.
    Returns what to call when the chat is ready, which sends it. */
export function holdForm(form: HTMLFormElement) {
  let ready = false, sent = false;
  form.addEventListener('submit', e => { e.preventDefault(); if (!ready) sent = true; });
  return () => { ready = true; if (sent) { sent = false; form.requestSubmit(); } };
}
