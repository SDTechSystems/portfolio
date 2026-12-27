import { $, amount, box, button, dayFromNow, fill, formError, initDialogs, initScreens, l, money, node, notice, plain, shortDate } from "./demo-core";
type Order = { n: number; client: string; item: string; problem: string; stage: number; tech: number; labor: number; note: string; parts: Record<number, number>; date: Date };
const stages = [l("Recibida", "Received"), l("Diagnóstico", "Diagnosis"), l("En reparación", "In repair"), l("Lista", "Ready"), l("Entregada", "Delivered")];
const news = [l("Ya la tenemos en el taller.", "We have it in the workshop."), l("La estamos revisando para darte un valor.", "We are checking it to give you a price."), l("Ya estamos trabajando en ella.", "We are working on it."), l("¡Lista! Puedes pasar por ella.", "Ready! You can pick it up."), l("Entregada. Gracias por confiar en el taller.", "Delivered. Thank you for trusting the workshop.")];
const techs = [l("Sin asignar", "Unassigned"), "Kami Rojas", "Leo Prada"];
const parts = [
  { name: l("Cadena 11 velocidades", "11-speed chain"), price: 98000, stock: 4, min: 3 }, { name: l("Pastillas de freno", "Brake pads"), price: 45000, stock: 2, min: 4 },
  { name: l("Neumático 700×28", "700×28 inner tube"), price: 28000, stock: 12, min: 6 }, { name: l("Guaya y funda", "Cable and housing"), price: 24000, stock: 1, min: 5 }, { name: l("Llanta de montaña 29″", "29″ mountain tire"), price: 135000, stock: 3, min: 2 },
];
const orders: Order[] = [
  { n: 201, client: "Mara Gil", item: l("Bici urbana verde", "Green city bike"), problem: l("Mantenimiento general", "General maintenance"), stage: 3, tech: 1, labor: 85000, note: l("Limpieza, ajuste de cambios y frenos.", "Cleaning, gear and brake adjustment."), parts: { 3: 1 }, date: dayFromNow(-4) },
  { n: 202, client: "Óscar Peña", item: l("Bici de ruta negra", "Black road bike"), problem: l("Salta la cadena al subir", "Chain skips uphill"), stage: 2, tech: 2, labor: 60000, note: l("Cadena estirada. Se cambia completa.", "Worn chain. Full replacement."), parts: { 0: 1 }, date: dayFromNow(-2) },
  { n: 203, client: "Irene Soto", item: l("Bici de montaña azul", "Blue mountain bike"), problem: l("Frena poco y suena", "Weak, noisy brakes"), stage: 2, tech: 1, labor: 50000, note: l("Pastillas gastadas.", "Worn pads."), parts: { 1: 1 }, date: dayFromNow(-2) },
  { n: 204, client: "Simón Vega", item: l("Bici plegable", "Folding bike"), problem: l("Se pincha seguido", "Frequent punctures"), stage: 1, tech: 2, labor: 0, note: "", parts: {}, date: dayFromNow(-1) },
  { n: 205, client: "Nadia Ruiz", item: l("Bici infantil", "Kids’ bike"), problem: l("Armar y ajustar", "Assemble and adjust"), stage: 0, tech: 0, labor: 0, note: "", parts: {}, date: dayFromNow(0) },
];
const code = (o: Order) => `GS-${o.n}`;
const total = (o: Order) => o.labor + Object.entries(o.parts).reduce((n, [i, q]) => n + parts[Number(i)].price * q, 0);
const row = (k: string, v: string, strong = false) => box("div", strong ? "is-total" : "", node("dt", k), node("dd", v));
let tracked: Order | undefined;

function renderBoard() {
  fill($("#sv-board"), ...stages.slice(0, 4).map((s, i) => {
    const list = orders.filter((o) => o.stage === i);
    return box("section", "sv-col", box("header", "", node("h2", s), node("span", String(list.length), "sv-count")), ...(list.length ? list.map((o) => {
      const b = button("", () => open(o), "sv-card");
      b.append(box("span", "sv-card-top", node("small", code(o)), node("small", shortDate(o.date))), node("strong", o.item), node("span", o.problem), box("span", "sv-card-top", node("small", techs[o.tech]), total(o) > 0 && node("b", money(total(o)))));
      return b;
    }) : [node("p", l("Sin órdenes", "No orders"), "muted sv-none")]));
  }));
}
function renderParts() {
  const low = parts.filter((p) => p.stock < p.min).length;
  $("#sv-low").textContent = low === 1 ? l("1 por pedir", "1 to reorder") : l(`${low} por pedir`, `${low} to reorder`);
  fill($("#sv-parts"), ...parts.map((p) => {
    const short = p.stock < p.min, restock = button(l("Entraron 5", "Add 5"), () => { p.stock += 5; refresh(); notice(l(`${p.name}: ahora hay ${p.stock}.`, `${p.name}: now ${p.stock} in stock.`)); });
    restock.setAttribute("aria-label", l(`Sumar 5 unidades de ${p.name}`, `Add 5 units of ${p.name}`));
    return box("article", "surface ex-row", box("span", "", node("strong", p.name), node("small", `${money(p.price)} · ${l("mínimo", "minimum")} ${p.min}`, "muted")), node("span", short ? l(`! Quedan ${p.stock}`, `! ${p.stock} left`) : l(`${p.stock} disponibles`, `${p.stock} available`), short ? "pill warning" : "pill"), restock);
  }));
}
function renderTrack() {
  if (!tracked) return;
  const o = tracked;
  fill($("#sv-track"), box("article", "surface sv-track", box("div", "section-title", box("div", "", node("small", code(o), "muted"), node("h2", o.item)), node("span", stages[o.stage], "pill")), node("p", news[o.stage], "sv-news"),
    box("ol", "sv-steps", ...stages.map((s, i) => { const li = node("li", s, i < o.stage ? "is-done" : i === o.stage ? "is-now" : ""); if (i === o.stage) li.setAttribute("aria-current", "step"); return li; })),
    box("dl", "", row(l("Recibida el", "Received on"), shortDate(o.date)), row(l("Valor hasta ahora", "Price so far"), total(o) ? money(total(o)) : l("Por definir", "To be defined")))));
}
const refresh = () => { renderBoard(); renderParts(); renderTrack(); };

const dialog = $<HTMLDialogElement>("#sv-dialog"), formDialog = $<HTMLDialogElement>("#sv-form-dialog"), form = $<HTMLFormElement>("#sv-form");
const option = (v: number, t: string, selected = false) => { const o = node("option", t); o.value = String(v); o.selected = selected; return o; };
function open(o: Order) {
  $("#sv-dialog-title").textContent = `${code(o)} · ${o.item}`;
  const tech = node("select"), note = node("textarea"), labor = node("input"), pick = node("select"), sums = box("dl", ""), used = box("ul", "sv-used"), error = node("p", "", "ex-error");
  error.setAttribute("role", "alert"); error.hidden = true;
  const warn = (text = "") => { error.textContent = text; error.hidden = !text; };
  tech.append(...techs.map((t, i) => option(i, t, i === o.tech)));
  tech.addEventListener("change", () => { o.tech = Number(tech.value); refresh(); });
  note.rows = 2; note.maxLength = 240; note.value = o.note; note.addEventListener("input", () => (o.note = note.value.trim()));
  labor.type = "number"; labor.min = "0"; labor.inputMode = "numeric"; labor.value = o.labor ? String(o.labor) : "";
  labor.addEventListener("input", () => { const v = labor.value === "" ? 0 : amount(labor.value); if (Number.isNaN(v)) warn(l("Revisa la mano de obra: solo valores positivos.", "Check the labor cost: positive amounts only.")); else { warn(); o.labor = v; draw(); refresh(); } });
  function draw() {
    const now = pick.value;
    fill(pick, ...parts.map((p, i) => { const x = option(i, `${p.name} (${p.stock})`, String(i) === now); x.disabled = p.stock < 1; return x; }));
    fill(used, ...Object.entries(o.parts).map(([i, q]) => {
      const p = parts[Number(i)], back = button(l("Devolver", "Return"), () => { p.stock++; if (q > 1) o.parts[Number(i)] = q - 1; else delete o.parts[Number(i)]; draw(); refresh(); }, "text-button");
      back.setAttribute("aria-label", l(`Devolver ${p.name} al inventario`, `Return ${p.name} to stock`));
      return box("li", "", node("span", `${q} × ${p.name}`), node("b", money(p.price * q)), o.stage < 4 && back);
    }));
    fill(sums, row(l("Total", "Total"), money(total(o)), true));
  }
  const addPart = button(l("Usar", "Use"), () => {
    const i = Number(pick.value), p = parts[i];
    if (!p || pick.value === "" || p.stock < 1) { warn(l("No quedan unidades de ese repuesto.", "That part is out of stock.")); return; }
    warn(); p.stock--; o.parts[i] = (o.parts[i] || 0) + 1; draw(); refresh();
  });
  const next = o.stage < 4 && button(o.stage === 3 ? l("Entregar al cliente", "Hand over to the customer") : l(`Pasar a «${stages[o.stage + 1]}»`, `Move to “${stages[o.stage + 1]}”`), () => {
    if (o.stage === 1 && !o.note) { warn(l("Escribe el diagnóstico antes de empezar la reparación.", "Write the diagnosis before starting the repair.")); note.focus(); return; }
    if (o.stage === 2 && !total(o)) { warn(l("Agrega la mano de obra o los repuestos antes de terminar.", "Add labor or parts before finishing.")); labor.focus(); return; }
    o.stage++; dialog.close(); refresh(); notice(`${code(o)}: ${stages[o.stage].toLowerCase()}.`);
  }, "primary");
  fill($("#sv-body"), node("p", `${o.client} · ${o.problem}`, "muted"), box("div", "sv-fields", box("label", "", l("Técnico", "Technician"), tech), box("label", "", l("Diagnóstico", "Diagnosis"), note), box("label", "", l("Mano de obra (COP)", "Labor (COP)"), labor), box("div", "sv-pick", box("label", "", l("Repuesto", "Part"), pick), addPart)), used, sums, error, next);
  draw(); dialog.showModal();
}
$("#sv-new").addEventListener("click", () => { form.reset(); formError(form); formDialog.showModal(); });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
  const bad = !v("client") ? l("Escribe quién trae el equipo.", "Enter who is dropping it off.") : !v("item") ? l("Describe el equipo.", "Describe the item.") : !v("problem") ? l("Cuenta qué le pasa.", "Describe the problem.") : "";
  formError(form, bad);
  if (bad) return;
  const o: Order = { n: Math.max(...orders.map((x) => x.n)) + 1, client: v("client"), item: v("item"), problem: v("problem"), stage: 0, tech: 0, labor: 0, note: "", parts: {}, date: dayFromNow(0) };
  orders.push(o); formDialog.close(); refresh(); notice(l(`Orden ${code(o)} creada. Pruébala en «Vista del cliente».`, `Order ${code(o)} created. Try it in “Customer view”.`));
});
$<HTMLFormElement>("#sv-search").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = plain(($<HTMLInputElement>("#sv-search input")).value).replace(/[^0-9]/g, "");
  tracked = orders.find((o) => String(o.n) === q);
  if (tracked) renderTrack(); else fill($("#sv-track"), node("p", l("No encontramos esa orden. Revisa el número del recibo.", "We couldn’t find that order. Check the number on your receipt."), "empty-state"));
});
initDialogs(); refresh(); initScreens();
