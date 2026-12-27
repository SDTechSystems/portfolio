import { $, $$, amount, box, button, fill, formError, initDialogs, initScreens, l, money, node, notice } from "./demo-core";
type Line = { item: number; qty: number; note: string; sent: boolean };
type State = "free" | "taking" | "kitchen" | "ready" | "bill";
type Table = { n: number; seats: number; state: State; lines: Line[]; at: number; before?: State };
type Item = { name: string; cat: number; price: number; icon: string };
const cats = ["Pizzas", l("Entradas", "Starters"), l("Bebidas", "Drinks"), l("Postres", "Desserts")];
const menu: Item[] = [
  { name: "Margarita", cat: 0, price: 32000, icon: "🍕" }, { name: "Pepperoni", cat: 0, price: 38000, icon: "🍕" }, { name: l("Huerta", "Garden"), cat: 0, price: 36000, icon: "🍕" }, { name: l("Cuatro quesos", "Four cheese"), cat: 0, price: 40000, icon: "🍕" },
  { name: l("Pan de ajo", "Garlic bread"), cat: 1, price: 14000, icon: "🥖" }, { name: l("Ensalada", "Salad"), cat: 1, price: 18000, icon: "🥗" },
  { name: l("Limonada", "Lemonade"), cat: 2, price: 9000, icon: "🍋" }, { name: l("Gaseosa", "Soda"), cat: 2, price: 7000, icon: "🥤" }, { name: l("Cerveza artesanal", "Craft beer"), cat: 2, price: 15000, icon: "🍺" },
  { name: l("Calzone de chocolate", "Chocolate calzone"), cat: 3, price: 22000, icon: "🍫" }, { name: "Gelato", cat: 3, price: 12000, icon: "🍨" },
];
const label: Record<State, string> = { free: l("Libre", "Free"), taking: l("Tomando pedido", "Taking order"), kitchen: l("En cocina", "In the kitchen"), ready: l("Pedido listo", "Order ready"), bill: l("Pide la cuenta", "Wants the bill") };
const now = Date.now(), ago = (m: number) => now - m * 60000;
const line = (item: number, qty: number, note = "", sent = true): Line => ({ item, qty, note, sent });
const tables: Table[] = [
  { n: 1, seats: 2, state: "kitchen", lines: [line(0, 1, l("Sin albahaca", "No basil")), line(6, 2)], at: ago(9) }, { n: 2, seats: 2, state: "free", lines: [], at: 0 },
  { n: 3, seats: 4, state: "bill", lines: [line(1, 1), line(2, 1), line(8, 3)], at: ago(52) }, { n: 4, seats: 4, state: "free", lines: [], at: 0 },
  { n: 5, seats: 4, state: "ready", lines: [line(3, 1), line(4, 1), line(7, 2)], at: ago(16) }, { n: 6, seats: 6, state: "kitchen", lines: [line(1, 2, l("Una mitad sin queso", "One half without cheese")), line(5, 1), line(6, 4)], at: ago(4) },
  { n: 7, seats: 6, state: "free", lines: [], at: 0 }, { n: 8, seats: 8, state: "free", lines: [], at: 0 },
];
type Sale = { n: number; total: number; tip: number; method: string; lines: Line[] };
const sales: Sale[] = [
  { n: 4, total: 85000, tip: 8500, method: "card", lines: [line(0, 1), line(1, 1), line(8, 1)] },
  { n: 2, total: 58000, tip: 0, method: "cash", lines: [line(3, 1), line(6, 2)] },
  { n: 7, total: 122000, tip: 12200, method: "transfer", lines: [line(1, 2), line(2, 1), line(4, 1), line(7, 0)] },
];
sales.forEach((s) => (s.lines = s.lines.filter((x) => x.qty > 0)));
sales.forEach((s) => { s.total = s.lines.reduce((n, x) => n + menu[x.item].price * x.qty, 0); if (s.tip) s.tip = Math.round(s.total * 0.1); });
const methods: Record<string, string> = { cash: l("Efectivo", "Cash"), card: l("Tarjeta", "Card"), transfer: l("Transferencia", "Bank transfer") };
let current = tables[1], cat = 0;
const total = (t: Table) => t.lines.reduce((n, x) => n + menu[x.item].price * x.qty, 0);
const tableName = (n: number) => l(`Mesa ${n}`, `Table ${n}`);
const row = (k: string, v: string) => box("div", "", node("dt", k), node("dd", v));

function renderTables() {
  fill($("#rs-tables"), ...tables.map((t) => {
    const b = button("", () => { current = t; renderSalon(); }, `rs-table is-${t.state}`);
    b.setAttribute("aria-pressed", String(t === current));
    b.append(node("strong", tableName(t.n)), node("small", l(`${t.seats} puestos`, `${t.seats} seats`)), node("span", label[t.state]));
    return b;
  }));
}
function renderMenu() {
  $$("#rs-cats button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === cat)));
  fill($("#rs-items"), ...menu.map((m, i) => {
    if (m.cat !== cat) return null;
    const b = button("", () => add(i), "rs-item"), icon = node("span", m.icon);
    icon.setAttribute("aria-hidden", "true");
    b.append(icon, node("strong", m.name), node("small", money(m.price)));
    b.disabled = current.state === "bill";
    return b;
  }));
}
function add(i: number) {
  const same = current.lines.find((x) => x.item === i && !x.sent && !x.note);
  if (same) same.qty = Math.min(same.qty + 1, 50); else current.lines.push(line(i, 1, "", false));
  if (current.state === "free") current.at = Date.now();
  if (current.state !== "taking") current.before = current.state;
  current.state = "taking";
  renderSalon();
}
function renderOrder() {
  const t = current, draft = t.lines.filter((x) => !x.sent);
  $("#rs-order-title").textContent = tableName(t.n);
  $("#rs-order-state").textContent = label[t.state];
  fill($("#rs-lines"), ...(t.lines.length ? t.lines.map((x) => {
    const m = menu[x.item], el = box("div", "rs-line", box("div", "rs-line-top", node("strong", `${x.qty} × ${m.name}`), node("span", money(m.price * x.qty))));
    if (x.sent) { el.append(node("small", x.note ? `“${x.note}” · ${l("enviado", "sent")}` : l("Enviado a cocina", "Sent to the kitchen"), "muted")); return el; }
    const minus = button("−", () => { x.qty--; if (!x.qty) t.lines.splice(t.lines.indexOf(x), 1); if (!t.lines.length) t.state = "free"; else if (!t.lines.some((y) => !y.sent)) t.state = t.before || "kitchen"; renderSalon(); });
    const plus = button("+", () => { x.qty = Math.min(x.qty + 1, 50); renderSalon(); });
    minus.setAttribute("aria-label", l(`Quitar una ${m.name}`, `Remove one ${m.name}`)); plus.setAttribute("aria-label", l(`Agregar una ${m.name}`, `Add one ${m.name}`));
    const note = node("input"); note.value = x.note; note.maxLength = 80; note.placeholder = l("Nota para la cocina", "Note for the kitchen"); note.setAttribute("aria-label", `${note.placeholder}: ${m.name}`);
    note.addEventListener("input", () => (x.note = note.value.trim()));
    el.append(box("div", "rs-line-edit", minus, plus, note));
    return el;
  }) : [node("p", l("Mesa libre. Agrega platos del menú.", "Free table. Add dishes from the menu."), "muted")]));
  fill($("#rs-total"), row(l("Total", "Total"), money(total(t))));
  const send = button(l("Enviar a cocina", "Send to the kitchen"), () => { draft.forEach((x) => (x.sent = true)); t.state = "kitchen"; t.at = Date.now(); refresh(); notice(l(`${tableName(t.n)}: pedido enviado a cocina.`, `${tableName(t.n)}: order sent to the kitchen.`)); }, "primary");
  send.disabled = !draft.length;
  const bill = button(l("Pasar a la cuenta", "Go to the bill"), openBill);
  bill.disabled = !t.lines.length || draft.length > 0 || t.state === "kitchen";
  const hint = t.state === "kitchen" ? l("La cuenta se habilita cuando la cocina marque el pedido como listo.", "The bill becomes available when the kitchen marks the order as ready.") : "";
  fill($("#rs-actions"), send, bill, hint && node("small", hint, "muted"));
}
const renderSalon = () => { renderTables(); renderMenu(); renderOrder(); };
function renderKitchen() {
  const list = tables.filter((t) => t.state === "kitchen").sort((x, y) => x.at - y.at);
  fill($("#rs-tickets"), ...(list.length ? list.map((t) => {
    const min = Math.max(0, Math.round((Date.now() - t.at) / 60000));
    const ul = box("ul", "", ...t.lines.map((x) => box("li", "", node("strong", `${x.qty} × ${menu[x.item].name}`), x.note && node("em", x.note))));
    return box("article", "rs-ticket", box("header", "", node("h2", tableName(t.n)), node("span", min < 1 ? l("Ahora", "Now") : l(`Hace ${min} min`, `${min} min ago`))), ul,
      button(l("Marcar listo", "Mark as ready"), () => { t.state = "ready"; refresh(); notice(l(`${tableName(t.n)}: pedido listo para llevar a la mesa.`, `${tableName(t.n)}: order ready to serve.`)); }, "primary"));
  }) : [node("p", l("No hay pedidos pendientes. Toma uno desde el salón.", "No pending orders. Take one from the tables."), "empty-state")]));
}
function renderSales() {
  $("#rs-sales").textContent = money(sales.reduce((n, s) => n + s.total, 0));
  $("#rs-tips").textContent = money(sales.reduce((n, s) => n + s.tip, 0));
  $("#rs-bills").textContent = String(sales.length);
  const units = menu.map((m, i) => ({ name: m.name, n: sales.flatMap((s) => s.lines).filter((x) => x.item === i).reduce((n, x) => n + x.qty, 0) })).filter((x) => x.n).sort((x, y) => y.n - x.n).slice(0, 5);
  fill($("#rs-top"), ...units.map((u) => { const li = box("li", "", node("span", u.name), node("b", String(u.n)), node("i")); li.style.setProperty("--w", `${(u.n / units[0].n) * 100}%`); return li; }));
  fill($("#rs-history"), ...[...sales].reverse().map((s) => box("div", "sale-row", box("div", "", node("strong", tableName(s.n)), node("small", methods[s.method], "muted")), box("div", "", node("strong", money(s.total + s.tip)), node("small", s.tip ? l(`Propina ${money(s.tip)}`, `Tip ${money(s.tip)}`) : l("Sin propina", "No tip"), "muted")))));
}
const refresh = () => { renderSalon(); renderKitchen(); renderSales(); };

const dialog = $<HTMLDialogElement>("#rs-bill"), form = $<HTMLFormElement>("#rs-bill-form");
const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
function openBill() {
  current.state = "bill"; renderSalon();
  $("#rs-bill-title").textContent = l("Cuenta · ", "Bill · ") + tableName(current.n);
  form.reset(); formError(form); renderBill(); dialog.showModal();
}
function bill() {
  const base = total(current), tip = field("tip").checked ? Math.round(base * 0.1) : 0, split = amount(field("split").value);
  return { base, tip, split: split >= 1 && split <= 20 ? split : NaN };
}
function renderBill() {
  const b = bill();
  fill($("#rs-bill-total"), row(l("Consumo", "Food and drinks"), money(b.base)), row(l("Propina", "Tip"), money(b.tip)), row(l("Total", "Total"), money(b.base + b.tip)), b.split > 1 && row(l("Cada persona", "Each person"), money(Math.ceil((b.base + b.tip) / b.split))));
}
form.addEventListener("input", renderBill);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const b = bill();
  if (Number.isNaN(b.split)) { formError(form, l("Divide la cuenta entre 1 y 20 personas.", "Split the bill between 1 and 20 people.")); return; }
  sales.push({ n: current.n, total: b.base, tip: b.tip, method: field("method").value, lines: current.lines });
  Object.assign(current, { state: "free", lines: [], at: 0 });
  dialog.close(); refresh(); notice(l(`${tableName(current.n)} cobrada y libre. No se hizo ningún cobro real.`, `${tableName(current.n)} paid and free. No real charge was made.`));
});
fill($("#rs-cats"), ...cats.map((c, i) => button(c, () => { cat = i; renderMenu(); }, "chip")));
initDialogs(); refresh(); initScreens();
