import { $, $$, amount, box, button, dayFromNow, es, fill, formError, initDialogs, initScreens, l, node, notice, plain } from "./demo-core";
// Times are minutes from midnight; days count from today. Everything lives in memory.
type State = "pending" | "confirmed" | "done";
type Appt = { id: number; day: number; who: number; start: number; service: number; name: string; phone: string; state: State; reminded?: boolean };
const OPEN = 8 * 60, CLOSE = 17 * 60, STEP = 30;
const team = [
  { name: "Dra. Salazar", area: l("Ortodoncia", "Orthodontics") },
  { name: "Dr. Ortiz", area: l("Odontología general", "General dentistry") },
  { name: "Dra. Mejía", area: l("Estética dental", "Cosmetic dentistry") },
];
const services = [
  { name: l("Valoración", "Check-up"), min: 30 },
  { name: l("Limpieza", "Cleaning"), min: 60 },
  { name: l("Control de ortodoncia", "Braces check"), min: 30 },
  { name: l("Resina", "Filling"), min: 60 },
  { name: l("Blanqueamiento", "Whitening"), min: 90 },
];
const states: Record<State, string> = { pending: l("Por confirmar", "To confirm"), confirmed: l("Confirmada", "Confirmed"), done: l("Atendida", "Seen") };
const people: [string, string, number][] = [
  ["Lucía Herrera", "300 000 0101", 4], ["Andrés Pardo", "300 000 0102", 2], ["Sofía Marín", "300 000 0103", 7], ["Tomás Rivas", "300 000 0104", 1],
  ["Elena Quiroga", "300 000 0105", 3], ["Julián Mora", "300 000 0106", 0], ["Paula Cárdenas", "300 000 0107", 5], ["Iván Beltrán", "300 000 0108", 2],
];
let id = 0;
const a = (day: number, who: number, start: number, service: number, p: number, state: State): Appt => ({ id: ++id, day, who, start: start * 60, service, name: people[p][0], phone: people[p][1], state });
let appts: Appt[] = [
  a(0, 0, 8, 2, 0, "done"), a(0, 0, 9.5, 2, 2, "confirmed"), a(0, 0, 14, 0, 5, "pending"), a(0, 1, 8.5, 1, 1, "confirmed"), a(0, 1, 11, 3, 4, "confirmed"), a(0, 1, 15, 0, 3, "pending"),
  a(0, 2, 9, 4, 6, "confirmed"), a(0, 2, 13.5, 0, 7, "confirmed"), a(1, 0, 9, 2, 6, "pending"), a(1, 1, 10, 1, 7, "pending"), a(1, 2, 14, 4, 0, "confirmed"), a(1, 0, 15.5, 0, 1, "pending"),
  a(2, 1, 8, 3, 2, "confirmed"), a(2, 2, 10.5, 0, 4, "pending"), a(3, 0, 11, 2, 0, "confirmed"), a(4, 1, 9, 1, 3, "pending"),
];
const visits = new Map(people.map(([name, , n]) => [name, n]));
let day = 0, who = "all", editing = 0;
const end = (x: Pick<Appt, "start" | "service">) => x.start + services[x.service].min;
const time = (m: number) => new Intl.DateTimeFormat(es ? "es-CO" : "en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, Math.floor(m / 60), m % 60));
const dayName = (n: number, long = false) => n === 0 ? l("Hoy", "Today") : n === 1 ? l("Mañana", "Tomorrow")
  : new Intl.DateTimeFormat(es ? "es-CO" : "en-US", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric" }).format(dayFromNow(n));
const DAYS = [0, 1, 2, 3, 4, 5, 6];

function renderDay() {
  const list = appts.filter((x) => x.day === day);
  $("#ag-title").textContent = l("Agenda · ", "Schedule · ") + dayName(day, true);
  $("#ag-count").textContent = String(list.length);
  $("#ag-ok").textContent = `${list.filter((x) => x.state !== "pending").length} / ${list.length}`;
  const free = (team.length * (CLOSE - OPEN) - list.reduce((n, x) => n + services[x.service].min, 0)) / 60;
  $("#ag-free").textContent = new Intl.NumberFormat(es ? "es-CO" : "en-US").format(free) + " h";
  $$("#ag-days button").forEach((b, i) => b.setAttribute("aria-pressed", String(DAYS[i] === day)));
  fill($("#ag-grid"), ...team.map((t, i) => {
    if (who !== "all" && Number(who) !== i) return null;
    const col = box("section", "ag-col", box("header", "", node("h2", t.name), node("small", t.area)));
    const mine = list.filter((x) => x.who === i).sort((x, y) => x.start - y.start);
    for (let m = OPEN; m < CLOSE; ) {
      const hit = mine.find((x) => x.start === m);
      if (hit) {
        const b = button("", () => openDetail(hit), `ag-appt is-${hit.state}`);
        b.style.setProperty("--slots", String(services[hit.service].min / STEP));
        b.append(node("small", `${time(hit.start)} – ${time(end(hit))}`), node("strong", hit.name), node("span", `${services[hit.service].name} · ${states[hit.state]}`));
        col.append(b);
        m = end(hit);
      } else {
        const at = m, b = button(`+ ${time(m)}`, () => openForm({ day, who: i, start: at }), "ag-free");
        b.setAttribute("aria-label", l(`Agendar con ${t.name} a las ${time(m)}`, `Book with ${t.name} at ${time(m)}`));
        col.append(b);
        m += STEP;
      }
    }
    return col;
  }));
}
function renderClients() {
  const q = plain($<HTMLInputElement>("#ag-search").value);
  const known = new Map<string, string>();
  [...people.map(([n, p]) => [n, p]), ...appts.map((x) => [x.name, x.phone])].forEach(([n, p]) => { if (!known.has(n)) known.set(n, p); });
  const list = [...known].filter(([n, p]) => plain(n + p + p.replace(/\s/g, "")).includes(q)).sort((x, y) => x[0].localeCompare(y[0]));
  fill($("#ag-clients"), ...(list.length ? list.map(([name, phone]) => {
    const next = appts.filter((x) => x.name === name && x.state !== "done").sort((x, y) => x.day - y.day || x.start - y.start)[0];
    const total = (visits.get(name) || 0) + appts.filter((x) => x.name === name && x.state === "done").length;
    return box("article", "surface ex-card", node("h2", name), node("p", phone || l("Sin teléfono", "No phone"), "muted"),
      node("p", total === 1 ? l("1 visita", "1 visit") : l(`${total} visitas`, `${total} visits`)),
      node("p", next ? `${l("Próxima", "Next")}: ${dayName(next.day)}, ${time(next.start)}` : l("Sin cita próxima", "No upcoming appointment"), next ? "pill" : "pill is-quiet"),
      button(l("Agendar", "Book"), () => openForm({ name, phone })));
  }) : [node("p", l("Nadie coincide con la búsqueda.", "Nobody matches your search."), "empty-state")]));
}
function renderReminders() {
  const list = appts.filter((x) => x.day === 1).sort((x, y) => x.start - y.start), left = list.filter((x) => !x.reminded).length;
  $("#ag-left").textContent = left ? l(`${left} por enviar`, `${left} to send`) : l("Todo listo", "All done");
  fill($("#ag-reminders"), ...(list.length ? list.map((x) => {
    const first = x.name.split(" ")[0];
    const msg = l(`Hola ${first}, te esperamos mañana a las ${time(x.start)} en Arco con ${team[x.who].name} (${services[x.service].name}). Responde SÍ para confirmar.`,
      `Hi ${first}, see you tomorrow at ${time(x.start)} at Arco with ${team[x.who].name} (${services[x.service].name}). Reply YES to confirm.`);
    const actions = box("div", "ex-actions");
    if (x.reminded) actions.append(node("span", l("✓ Marcado como enviado", "✓ Marked as sent"), "pill"));
    else actions.append(button(l("Marcar como enviado", "Mark as sent"), () => { x.reminded = true; renderReminders(); notice(l("Marcado en la demo. No se envió ningún mensaje.", "Marked in the demo. No message was sent.")); }));
    if (x.state === "pending") actions.append(button(l("Respondió que sí", "They said yes"), () => { x.state = "confirmed"; refresh(); }, "primary"));
    return box("article", "surface ag-reminder", box("div", "", node("h2", x.name), node("p", `${time(x.start)} · ${states[x.state]}`, "muted")), node("p", msg, "ag-bubble"), actions);
  }) : [node("p", l("Mañana no hay citas.", "No appointments tomorrow."), "empty-state")]));
}
const refresh = () => { renderDay(); renderClients(); renderReminders(); };

const dialog = $<HTMLDialogElement>("#ag-dialog"), form = $<HTMLFormElement>("#ag-form"), detail = $<HTMLDialogElement>("#ag-detail");
const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement;
const option = (v: number | string, t: string) => { const o = node("option", t); o.value = String(v); return o; };
fill(field("service"), ...services.map((s, i) => option(i, `${s.name} · ${s.min} min`)));
fill(field("who"), ...team.map((t, i) => option(i, `${t.name} · ${t.area}`)));
fill(field("day"), ...DAYS.map((d) => option(d, dayName(d, true))));
for (let m = OPEN; m < CLOSE; m += STEP) field("start").append(option(m, time(m)));
fill($("#ag-names"), ...people.map(([n]) => option(n, "")));
fill($("#ag-who"), option("all", l("Todo el equipo", "The whole team")), ...team.map((t, i) => option(i, t.name)));
fill($("#ag-days"), ...DAYS.map((d) => button(dayName(d), () => { day = d; renderDay(); }, "chip")));

function openForm(x: Partial<Appt> = {}) {
  editing = x.id || 0;
  $("#ag-dialog-title").textContent = editing ? l("Cambiar cita", "Change appointment") : l("Nueva cita", "New appointment");
  field("name").value = x.name || ""; field("phone").value = x.phone || "";
  field("service").value = String(x.service ?? 0); field("who").value = String(x.who ?? 0);
  field("day").value = String(x.day ?? day); field("start").value = String(x.start ?? OPEN);
  formError(form);
  detail.close(); dialog.showModal(); field("name").focus();
}
function openDetail(x: Appt) {
  $("#ag-detail-title").textContent = x.name;
  const row = (k: string, v: string) => box("div", "", node("dt", k), node("dd", v));
  const set = (state: State) => () => { x.state = state; detail.close(); refresh(); notice(`${x.name}: ${states[state].toLowerCase()}.`); };
  fill($("#ag-detail-body"),
    box("dl", "", row(l("Servicio", "Service"), services[x.service].name), row(l("Profesional", "Professional"), team[x.who].name), row(l("Cuándo", "When"), `${dayName(x.day)}, ${time(x.start)} – ${time(end(x))}`), row(l("Teléfono", "Phone"), x.phone || "—"), row(l("Estado", "Status"), states[x.state])),
    box("div", "ex-actions", x.state === "pending" && button(l("Confirmar", "Confirm"), set("confirmed"), "primary"), x.state !== "done" && button(l("Marcar atendida", "Mark as seen"), set("done")),
      x.state !== "done" && button(l("Cambiar", "Change"), () => openForm(x)),
      x.state !== "done" && button(l("Cancelar cita", "Cancel appointment"), () => { appts = appts.filter((y) => y !== x); detail.close(); refresh(); notice(l("Cita cancelada. El espacio quedó libre.", "Appointment cancelled. The slot is free again.")); }, "text-button")));
  detail.showModal();
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const x = { day: Number(field("day").value), who: Number(field("who").value), start: Number(field("start").value), service: Number(field("service").value), name: field("name").value.trim().replace(/\s+/g, " "), phone: field("phone").value.trim() };
  if (!x.name) { formError(form, l("Escribe el nombre del paciente.", "Enter the patient’s name.")); field("name").focus(); return; }
  if (x.phone && Number.isNaN(amount(x.phone.replace(/[\s+()-]/g, "").slice(-9)))) { formError(form, l("Revisa el teléfono: solo números.", "Check the phone: numbers only.")); return; }
  if (end(x) > CLOSE) { formError(form, l(`Ese servicio terminaría después del cierre (${time(CLOSE)}). Elige una hora más temprano.`, `That service would end after closing time (${time(CLOSE)}). Choose an earlier time.`)); return; }
  const clash = appts.filter((y) => y.id !== editing && y.day === x.day && x.start < end(y) && y.start < end(x));
  const busy = clash.find((y) => y.who === x.who), twice = clash.find((y) => plain(y.name) === plain(x.name));
  if (busy) { formError(form, l(`Se cruza con la cita de ${busy.name}, de ${time(busy.start)} a ${time(end(busy))}.`, `It clashes with ${busy.name}’s appointment, from ${time(busy.start)} to ${time(end(busy))}.`)); return; }
  if (twice) { formError(form, l(`${twice.name} ya tiene una cita a esa hora con ${team[twice.who].name}.`, `${twice.name} already has an appointment at that time with ${team[twice.who].name}.`)); return; }
  const old = appts.find((y) => y.id === editing);
  if (old) Object.assign(old, x, { reminded: false }); else appts.push({ id: ++id, state: "pending", ...x });
  day = x.day; dialog.close(); refresh();
  notice(l(`Cita guardada: ${x.name}, ${dayName(x.day).toLowerCase()} a las ${time(x.start)}.`, `Appointment saved: ${x.name}, ${dayName(x.day).toLowerCase()} at ${time(x.start)}.`));
});
$("#ag-new").addEventListener("click", () => openForm({}));
$("#ag-who").addEventListener("change", (e) => { who = (e.target as HTMLSelectElement).value; renderDay(); });
$("#ag-search").addEventListener("input", renderClients);
// Phones start with one professional: three columns side by side would be unreadable there.
if (matchMedia("(max-width: 700px)").matches) { who = "0"; $<HTMLSelectElement>("#ag-who").value = who; }
initDialogs(); refresh(); initScreens();
