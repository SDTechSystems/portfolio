import { $, $$, amount, box, button, dayFromNow, es, fill, formError, initDialogs, initScreens, l, money, node, notice, shortDate } from "./demo-core";
type Move = { text: string; amount: number; cat: number; date: Date }; // cat -1 is income
const cats = [
  { name: l("Mercado", "Groceries"), icon: "🛒", max: 700000 }, { name: l("Casa y servicios", "Home and utilities"), icon: "🏠", max: 1250000 }, { name: l("Transporte", "Transport"), icon: "🚌", max: 260000 },
  { name: l("Salidas", "Going out"), icon: "🍿", max: 300000 }, { name: l("Salud", "Health"), icon: "💊", max: 200000 },
];
const day = (n: number) => { const d = dayFromNow(0); d.setDate(Math.max(1, d.getDate() - n)); return d; };
let moves: Move[] = [
  { text: l("Salario", "Salary"), amount: 3400000, cat: -1, date: day(20) }, { text: l("Trabajo independiente", "Freelance work"), amount: 450000, cat: -1, date: day(9) },
  { text: l("Arriendo", "Rent"), amount: 980000, cat: 1, date: day(19) }, { text: l("Internet y energía", "Internet and power"), amount: 214000, cat: 1, date: day(12) },
  { text: l("Mercado grande", "Main grocery run"), amount: 386000, cat: 0, date: day(15) }, { text: l("Plaza", "Farmers’ market"), amount: 92000, cat: 0, date: day(4) },
  { text: l("Recarga de transporte", "Transit card"), amount: 80000, cat: 2, date: day(8) }, { text: l("Cine y comida", "Movies and dinner"), amount: 118000, cat: 3, date: day(6) },
  { text: l("Cumpleaños de Ana", "Ana’s birthday"), amount: 155000, cat: 3, date: day(2) }, { text: l("Medicinas", "Medicine"), amount: 46000, cat: 4, date: day(1) },
];
const goals = [{ name: l("Viaje al mar", "Beach trip"), icon: "🏖️", saved: 1350000, goal: 2000000 }, { name: l("Computador nuevo", "New laptop"), icon: "💻", saved: 900000, goal: 3600000 }, { name: l("Fondo de emergencias", "Emergency fund"), icon: "☂️", saved: 2700000, goal: 6000000 }];
const past = [2310000, 2085000, 2460000, 1990000, 2240000];
const fmt = new Intl.DateTimeFormat(es ? "es-CO" : "en-US", { month: "short" });
const monthName = (back: number) => { const d = dayFromNow(0); d.setDate(1); d.setMonth(d.getMonth() - back); return fmt.format(d).replace(".", ""); };
const spent = (c?: number) => moves.filter((m) => m.cat >= 0 && (c === undefined || m.cat === c)).reduce((n, m) => n + m.amount, 0);
const income = () => moves.filter((m) => m.cat < 0).reduce((n, m) => n + m.amount, 0);
const short = (n: number) => new Intl.NumberFormat(es ? "es-CO" : "en-US", { maximumFractionDigits: 1 }).format(n / 1e6) + " M";
const icon = (t: string) => { const s = node("span", t, "fn-icon"); s.setAttribute("aria-hidden", "true"); return s; };
let filter = "all", goalAt = -1;

function renderHome() {
  $("#fn-month").textContent = new Intl.DateTimeFormat(es ? "es-CO" : "en-US", { month: "long", year: "numeric" }).format(new Date()).toUpperCase();
  $("#fn-left").textContent = money(income() - spent()); $("#fn-in").textContent = money(income()); $("#fn-out").textContent = money(spent());
  fill($("#fn-budget"), ...cats.map((c, i) => {
    const s = spent(i), p = s / c.max, over = s > c.max, near = !over && p >= 0.8, bar = box("div", `ex-meter${over ? " is-over" : near ? " is-near" : ""}`);
    bar.style.setProperty("--w", `${Math.min(100, p * 100)}%`);
    const hint = over ? l(`! Te pasaste por ${money(s - c.max)}`, `! Over by ${money(s - c.max)}`) : near ? l(`! Cerca del tope: quedan ${money(c.max - s)}`, `! Near the limit: ${money(c.max - s)} left`) : l(`Quedan ${money(c.max - s)}`, `${money(c.max - s)} left`);
    return box("li", "", icon(c.icon), box("div", "", box("p", "", node("strong", c.name), node("span", `${money(s)} / ${money(c.max)}`)), bar, node("small", hint, over || near ? "fn-warn" : "muted")));
  }));
  const months = [...past, spent()], top = Math.max(...months);
  fill($("#fn-chart"), ...months.map((v, i) => {
    const name = monthName(5 - i), b = button("", () => notice(`${name}: ${money(v)}`), `fn-bar${i === 5 ? " is-now" : ""}`);
    b.style.setProperty("--h", `${(v / top) * 100}%`); b.setAttribute("aria-label", `${name}: ${money(v)}`); b.dataset.tip = money(v);
    b.append(node("span", short(v)), node("i"), node("small", name));
    return b;
  }));
  fill($("#fn-rows"), ...months.map((v, i) => box("tr", "", node("td", monthName(5 - i)), node("td", money(v)))));
}
function renderMoves() {
  const list = moves.filter((m) => filter === "all" || String(m.cat) === filter).sort((x, y) => y.date.getTime() - x.date.getTime());
  fill($("#fn-list"), ...(list.length ? list.map((m) => {
    const del = button("✕", () => { moves = moves.filter((x) => x !== m); refresh(); notice(l(`Borraste «${m.text}».`, `You deleted “${m.text}”.`)); }, "icon-button");
    del.setAttribute("aria-label", l(`Borrar ${m.text}`, `Delete ${m.text}`));
    return box("div", "fn-move", icon(m.cat < 0 ? "💼" : cats[m.cat].icon), box("div", "", node("strong", m.text), node("small", `${shortDate(m.date)} · ${m.cat < 0 ? l("Ingreso", "Income") : cats[m.cat].name}`, "muted")), node("b", `${m.cat < 0 ? "+" : "−"} ${money(m.amount)}`, m.cat < 0 ? "positive" : ""), del);
  }) : [node("p", l("No hay movimientos en esta categoría.", "No transactions in this category."), "empty-state")]));
}
function renderGoals() {
  fill($("#fn-goals"), ...goals.map((g, i) => {
    const done = g.saved >= g.goal, bar = box("div", "ex-meter");
    bar.style.setProperty("--w", `${Math.min(100, (g.saved / g.goal) * 100)}%`);
    return box("article", "surface ex-card", icon(g.icon), node("h2", g.name), node("p", `${money(g.saved)} / ${money(g.goal)}`), bar, node("p", done ? l("✓ ¡Meta cumplida!", "✓ Goal reached!") : `${Math.floor((g.saved / g.goal) * 100)} % · ${l("faltan", "to go:")} ${money(g.goal - g.saved)}`, "muted"), !done && button(l("Aportar", "Add money"), () => openGoal(i)));
  }));
}
const refresh = () => { renderHome(); renderMoves(); renderGoals(); };
const dialog = $<HTMLDialogElement>("#fn-dialog"), form = $<HTMLFormElement>("#fn-form"), goalDialog = $<HTMLDialogElement>("#fn-goal"), goalForm = $<HTMLFormElement>("#fn-goal-form");
const field = (f: HTMLFormElement, n: string) => f.elements.namedItem(n) as HTMLInputElement;
const option = (v: string, t: string) => { const o = node("option", t); o.value = v; return o; };
const type = () => (form.elements.namedItem("type") as RadioNodeList).value;
fill(field(form, "cat"), ...cats.map((c, i) => option(String(i), c.name)));
fill($("#fn-filter"), option("all", l("Todas", "All")), option("-1", l("Ingresos", "Income")), ...cats.map((c, i) => option(String(i), c.name)));
$("#fn-filter").addEventListener("change", (e) => { filter = (e.target as HTMLSelectElement).value; renderMoves(); });
$$("[data-fn-add]").forEach((b) => b.addEventListener("click", () => { form.reset(); formError(form); $("#fn-cat-label").hidden = false; dialog.showModal(); field(form, "amount").focus(); }));
form.addEventListener("change", () => ($("#fn-cat-label").hidden = type() === "in"));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = amount(field(form, "amount").value), text = field(form, "text").value.trim();
  const bad = !(value > 0) ? l("Escribe un valor mayor que cero.", "Enter an amount above zero.") : !text ? l("Escribe en qué fue.", "Enter what it was for.") : "";
  formError(form, bad);
  if (bad) return;
  const cat = type() === "in" ? -1 : Number(field(form, "cat").value);
  moves.push({ text, amount: value, cat, date: dayFromNow(0) });
  dialog.close(); refresh();
  notice(cat >= 0 && spent(cat) > cats[cat].max ? l(`Guardado. Pasaste el tope de ${cats[cat].name}.`, `Saved. You went over the ${cats[cat].name} limit.`) : l("Movimiento guardado en la demo.", "Transaction saved in the demo."));
});
function openGoal(i: number) {
  goalAt = i; goalForm.reset(); formError(goalForm);
  $("#fn-goal-title").textContent = i < 0 ? l("Nueva meta", "New goal") : l(`Aportar a «${goals[i].name}»`, `Add to “${goals[i].name}”`);
  $("#fn-goal-label").textContent = i < 0 ? l("Cuánto necesitas (COP)", "How much you need (COP)") : l("Valor del aporte (COP)", "Amount to add (COP)");
  $("#fn-goal-name").hidden = i >= 0; goalDialog.showModal();
}
$("#fn-goal-new").addEventListener("click", () => openGoal(-1));
goalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = amount(field(goalForm, "amount").value), name = field(goalForm, "name").value.trim(), g = goals[goalAt];
  const bad = goalAt < 0 && !name ? l("Ponle un nombre a la meta.", "Name your goal.") : !(value > 0) ? l("Escribe un valor mayor que cero.", "Enter an amount above zero.") : g && value > g.goal - g.saved ? l(`Solo faltan ${money(g.goal - g.saved)} para esta meta.`, `Only ${money(g.goal - g.saved)} left to reach this goal.`) : "";
  formError(goalForm, bad);
  if (bad) return;
  if (g) g.saved += value; else goals.push({ name, icon: "⭐", saved: 0, goal: value });
  goalDialog.close(); refresh(); notice(g && g.saved >= g.goal ? l("¡Meta cumplida!", "Goal reached!") : l("Guardado en la demo.", "Saved in the demo."));
});
initDialogs(); refresh(); initScreens();
