import { $, $$, amount, box, button, dayFromNow, fill, formError, initDialogs, initScreens, l, money, node, notice, shortDate } from "./demo-core";
type Item = { text: string; qty: number; price: number };
type State = "draft" | "sent" | "approved" | "rejected";
type Quote = { n: number; client: string; title: string; items: Item[]; discount: number; vat: boolean; valid: number; date: Date; state: State; invoiced?: boolean };
type Invoice = { n: number; quote: Quote; due: Date; paid: { amount: number; date: Date }[] };
const states: Record<State, string> = { draft: l("Borrador", "Draft"), sent: l("Enviada", "Sent"), approved: l("Aprobada", "Approved"), rejected: l("No aprobada", "Declined") };
const it = (text: string, qty: number, price: number): Item => ({ text, qty, price });
const quotes: Quote[] = [
  { n: 118, client: "Café Bruma", title: l("Rediseño del local", "Shop redesign"), items: [it(l("Diseño y planos", "Design and plans"), 1, 3200000), it(l("Visitas de obra", "Site visits"), 4, 280000), it(l("Selección de mobiliario", "Furniture selection"), 1, 950000)], discount: 0, vat: true, valid: 15, date: dayFromNow(-3), state: "sent" },
  { n: 117, client: "Laura Pinzón", title: l("Sala y comedor", "Living and dining room"), items: [it(l("Propuesta de diseño", "Design proposal"), 1, 1800000), it(l("Imágenes en 3D", "3D images"), 5, 160000)], discount: 10, vat: false, valid: 15, date: dayFromNow(-6), state: "approved" },
  { n: 116, client: l("Consultorio Vital", "Vital Clinic"), title: l("Recepción y sala de espera", "Front desk and waiting room"), items: [it(l("Diseño integral", "Full design"), 1, 4100000), it(l("Señalización", "Signage"), 8, 95000)], discount: 5, vat: true, valid: 30, date: dayFromNow(-24), state: "approved", invoiced: true },
  { n: 115, client: "Hotel Mirlo", title: l("Lobby y terraza", "Lobby and terrace"), items: [it(l("Concepto y materiales", "Concept and materials"), 1, 5600000)], discount: 0, vat: true, valid: 15, date: dayFromNow(-31), state: "rejected" },
];
const invoices: Invoice[] = [{ n: 41, quote: quotes[2], due: dayFromNow(-2), paid: [{ amount: 2500000, date: dayFromNow(-18) }] }];
let filter: State | "all" = "all", paying: Invoice | undefined;
let items: Item[] = [it("", 1, 0)];
const math = (q: Pick<Quote, "items" | "discount" | "vat">) => {
  const sub = q.items.reduce((n, x) => n + (x.qty || 0) * (x.price || 0), 0), off = Math.round((sub * (q.discount || 0)) / 100), vat = q.vat ? Math.round((sub - off) * 0.19) : 0;
  return { sub, off, vat, total: sub - off + vat };
};
const paid = (v: Invoice) => v.paid.reduce((n, x) => n + x.amount, 0);
const left = (v: Invoice) => math(v.quote).total - paid(v);
const row = (k: string, v: string, strong = false) => box("div", strong ? "is-total" : "", node("dt", k), node("dd", v));

function paper(target: Element, q: Omit<Quote, "state">, heading: string) {
  const m = math(q), until = new Date(q.date);
  until.setDate(until.getDate() + (q.valid || 0));
  fill(target,
    box("header", "", box("div", "", node("strong", "Umbral", "qt-logo"), node("small", l("Diseño interior · Negocio ficticio", "Interior design · Fictional business"))), box("div", "", node("strong", heading), node("small", shortDate(q.date)))),
    box("div", "qt-for", node("small", l("Para", "For")), node("strong", q.client || l("Nombre del cliente", "Client name")), node("p", q.title || l("Nombre del proyecto", "Project name"))),
    box("ul", "qt-rows", ...q.items.filter((x) => x.text || x.price).map((x) => box("li", "", box("span", "", node("b", x.text || l("Ítem", "Item")), node("small", `${x.qty || 0} × ${money(x.price || 0)}`)), node("span", money((x.qty || 0) * (x.price || 0)))))),
    box("dl", "", row(l("Subtotal", "Subtotal"), money(m.sub)), m.off > 0 && row(l(`Descuento ${q.discount} %`, `Discount ${q.discount}%`), `− ${money(m.off)}`), m.vat > 0 && row(l("IVA 19 %", "VAT 19%"), money(m.vat)), row(l("Total", "Total"), money(m.total), true)),
    node("p", l(`Válida hasta el ${shortDate(until)}. Documento de ejemplo, sin valor comercial.`, `Valid until ${shortDate(until)}. Sample document with no commercial value.`), "qt-foot"));
}
function renderQuotes() {
  const sum = (s: State) => quotes.filter((q) => q.state === s).reduce((n, q) => n + math(q).total, 0);
  $("#qt-open").textContent = money(sum("sent")); $("#qt-won").textContent = money(sum("approved"));
  $("#qt-due").textContent = money(invoices.reduce((n, v) => n + left(v), 0));
  $$("#qt-filters button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === filter)));
  const list = quotes.filter((q) => filter === "all" || q.state === filter).sort((x, y) => y.n - x.n);
  fill($("#qt-list"), ...(list.length ? list.map((q) => {
    const b = button("", () => open(q), "surface ex-row");
    b.append(box("span", "", node("strong", q.client), node("small", `N.º ${q.n} · ${q.title}`, "muted")), node("span", states[q.state], `pill is-${q.state}`), node("b", money(math(q).total)));
    return b;
  }) : [node("p", l("No hay cotizaciones con este estado.", "No quotes with this status."), "empty-state")]));
}
function renderInvoices() {
  fill($("#qt-invoices"), ...(invoices.length ? invoices.map((v) => {
    const total = math(v.quote).total, rest = left(v), late = rest > 0 && v.due.getTime() < dayFromNow(0).getTime();
    const bar = box("div", "ex-meter"), pay = button(l("Registrar abono", "Record payment"), () => openPay(v), "primary");
    bar.style.setProperty("--w", `${Math.min(100, (paid(v) / total) * 100)}%`);
    return box("article", "surface qt-invoice", box("div", "section-title", box("div", "", node("h2", v.quote.client), node("p", l(`Cuenta de cobro ${v.n} · vence el ${shortDate(v.due)}`, `Payment request ${v.n} · due ${shortDate(v.due)}`), "muted")), node("span", rest <= 0 ? l("✓ Pagada", "✓ Paid") : late ? l("! Vencida", "! Overdue") : l("Al día", "On time"), rest > 0 && late ? "pill warning" : "pill")),
      bar, box("dl", "", row(l("Total", "Total"), money(total)), ...v.paid.map((p) => row(l(`Abono del ${shortDate(p.date)}`, `Payment on ${shortDate(p.date)}`), money(p.amount))), row(l("Saldo", "Balance"), money(rest), true)), rest > 0 && pay);
  }) : [node("p", l("Todavía no hay cuentas de cobro.", "No payment requests yet."), "empty-state")]));
}
const refresh = () => { renderQuotes(); renderInvoices(); };
const dialog = $<HTMLDialogElement>("#qt-dialog"), payDialog = $<HTMLDialogElement>("#qt-pay"), payForm = $<HTMLFormElement>("#qt-pay-form");
function open(q: Quote) {
  $("#qt-dialog-title").textContent = l(`Cotización ${q.n}`, `Quote ${q.n}`);
  const set = (s: State, text: string) => () => { q.state = s; refresh(); open(q); notice(text); };
  fill($("#qt-actions"), node("span", states[q.state], `pill is-${q.state}`),
    q.state === "draft" && button(l("Marcar como enviada", "Mark as sent"), set("sent", l("Cotización marcada como enviada. No salió ningún correo.", "Quote marked as sent. No email was sent.")), "primary"),
    q.state === "sent" && button(l("La aprobaron", "It was approved"), set("approved", l("Aprobada. Ya puedes crear la cuenta de cobro.", "Approved. You can now create the payment request.")), "primary"),
    q.state === "sent" && button(l("No la aprobaron", "It was declined"), set("rejected", l("Quedó como no aprobada.", "Marked as declined."))),
    q.state === "approved" && !q.invoiced && button(l("Crear cuenta de cobro", "Create payment request"), () => { q.invoiced = true; invoices.unshift({ n: Math.max(40, ...invoices.map((v) => v.n)) + 1, quote: q, due: dayFromNow(15), paid: [] }); dialog.close(); refresh(); location.hash = "cobros"; }, "primary"),
    q.invoiced && node("span", l("Ya tiene cuenta de cobro", "Payment request created"), "muted"));
  paper($("#qt-doc"), q, l(`Cotización ${q.n}`, `Quote ${q.n}`));
  if (!dialog.open) dialog.showModal();
}
function openPay(v: Invoice) {
  paying = v; payForm.reset(); formError(payForm);
  $("#qt-pay-info").textContent = l(`${v.quote.client} debe ${money(left(v))}.`, `${v.quote.client} owes ${money(left(v))}.`);
  payDialog.showModal();
}
payForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!paying) return;
  const value = amount((payForm.elements.namedItem("amount") as HTMLInputElement).value), rest = left(paying);
  if (!(value > 0)) { formError(payForm, l("Escribe un valor mayor que cero.", "Enter an amount above zero.")); return; }
  if (value > rest) { formError(payForm, l(`El abono supera el saldo de ${money(rest)}.`, `The payment is higher than the ${money(rest)} balance.`)); return; }
  paying.paid.push({ amount: value, date: dayFromNow(0) });
  payDialog.close(); refresh();
  notice(value === rest ? l("Cuenta pagada por completo.", "Paid in full.") : l("Abono guardado en la demo.", "Payment saved in the demo."));
});
// ---- Editor
const form = $<HTMLFormElement>("#qt-form");
const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
const draft = () => ({ n: Math.max(...quotes.map((q) => q.n)) + 1, client: field("client").value.trim(), title: field("title").value.trim(), items, discount: Math.min(100, amount(field("discount").value) || 0), vat: field("vat").checked, valid: amount(field("valid").value) || 0, date: dayFromNow(0) });
const preview = () => { const q = draft(); paper($("#qt-preview"), q, l(`Cotización ${q.n}`, `Quote ${q.n}`)); };
function renderItems() {
  fill($("#qt-items"), ...items.map((x, i) => {
    const input = (label: string, value: string, type: string, set: (v: string) => void) => {
      const el = node("input"); el.type = type; el.value = value; if (type === "number") { el.min = "0"; el.inputMode = "numeric"; } else el.maxLength = 80;
      el.addEventListener("input", () => { set(el.value); preview(); });
      return box("label", "", label, el);
    };
    const remove = button("✕", () => { items.splice(i, 1); renderItems(); preview(); }, "icon-button");
    remove.setAttribute("aria-label", l(`Quitar el ítem ${i + 1}`, `Remove item ${i + 1}`)); remove.disabled = items.length === 1;
    return box("div", "qt-item", input(l("Descripción", "Description"), x.text, "text", (v) => (x.text = v.trim())), input(l("Cantidad", "Quantity"), String(x.qty), "number", (v) => (x.qty = amount(v))), input(l("Valor unitario", "Unit price"), x.price ? String(x.price) : "", "number", (v) => (x.price = amount(v))), remove);
  }));
}
$("#qt-add").addEventListener("click", () => { items.push(it("", 1, 0)); renderItems(); preview(); $<HTMLInputElement>("#qt-items .qt-item:last-child input").focus(); });
form.addEventListener("input", preview);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const off = amount(field("discount").value), valid = amount(field("valid").value), q = draft();
  const bad = !q.client ? l("Escribe el nombre del cliente.", "Enter the client’s name.") : !q.title ? l("Ponle un nombre al proyecto.", "Name the project.")
    : items.some((x) => !x.text || !(x.qty > 0) || !(x.price > 0)) ? l("Cada ítem necesita descripción, cantidad y valor.", "Every item needs a description, a quantity and a price.")
    : !(off >= 0 && off <= 100) ? l("El descuento va de 0 a 100 %.", "The discount goes from 0 to 100%.") : !(valid >= 1 && valid <= 180) ? l("La validez va de 1 a 180 días.", "The quote can be valid for 1 to 180 days.") : "";
  formError(form, bad);
  if (bad) return;
  quotes.push({ ...q, state: "draft" });
  items = [it("", 1, 0)]; form.reset(); renderItems(); preview(); filter = "all"; refresh();
  location.hash = "cotizaciones"; notice(l(`Cotización ${q.n} guardada como borrador.`, `Quote ${q.n} saved as a draft.`));
});
fill($("#qt-filters"), ...(["all", "draft", "sent", "approved", "rejected"] as const).map((s) => { const b = button(s === "all" ? l("Todas", "All") : states[s], () => { filter = s; renderQuotes(); }, "chip"); b.dataset.state = s; return b; }));
initDialogs(); renderItems(); preview(); refresh(); initScreens();
