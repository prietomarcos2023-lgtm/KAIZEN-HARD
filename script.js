/* ============================================================
   BITÁCORA DEL SOBERANO — motor de puntaje
   Filosofía: el número sube por el proceso, no por el resultado.
   ============================================================ */

const STORAGE_KEY = "bitacora-soberano-v1";

const STAGES = [
  { name: "Ermitaño",         numeral: "I",   min: 0,    desc: "Construye el ritual antes de pedir el resultado." },
  { name: "Mago",             numeral: "II",  min: 1000, desc: "El proceso ya no se negocia. Empieza a producir." },
  { name: "Héroe",            numeral: "III", min: 3000, desc: "Sales al mundo. Lo construido se pone a prueba." },
  { name: "Soberano-Dionisio",numeral: "IV",  min: 7000, desc: "Ya no hace falta decidir. El sistema es quien eres." }
];

const HABITS = [
  { id: "entreno",  label: "Entreno del día (fuerza o cardio bajo impacto)" },
  { id: "trading",  label: "Sesión Londres 3am (protocolo circadiano)" },
  { id: "ayuno",    label: "Ayuno 24h (objetivo: 1x por semana)" }
];

const DAY_MS = 86400000;
const todayStr = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / DAY_MS);

function defaultState() {
  const habits = {};
  HABITS.forEach(h => { habits[h.id] = { streak: 0, lives: 2, lastDate: null }; });
  return {
    xp: 0,
    habits,
    payoutTotal: 0,
    benchBest: 0,
    weightCurrent: 98,
    trades: [],
    gymSessions: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch { return defaultState(); }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

/* ---------- Cofre: recompensa variable ---------- */
function maybeChest(baseLabel) {
  if (Math.random() < 0.22) {
    const bonus = Math.floor(Math.random() * 16) + 5; // 5-20
    state.xp += bonus;
    showChest(`Cofre — ${baseLabel} +${bonus} XP extra`);
  }
}

function showChest(msg) {
  const el = document.getElementById("chest-toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- Nivel ---------- */
function getStage(xp) {
  let current = STAGES[0];
  for (const s of STAGES) if (xp >= s.min) current = s;
  return current;
}

function renderStage() {
  const stage = getStage(state.xp);
  const idx = STAGES.indexOf(stage);
  const next = STAGES[idx + 1];
  document.getElementById("stage-numeral").textContent = stage.numeral;
  document.getElementById("stage-name").textContent = stage.name;
  document.getElementById("stage-desc").textContent = stage.desc;

  const floor = stage.min;
  const ceil = next ? next.min : stage.min + 3000;
  const pct = Math.min(100, ((state.xp - floor) / (ceil - floor)) * 100);
  document.getElementById("xp-fill").style.width = pct + "%";
  document.getElementById("xp-label").textContent =
    next ? `${state.xp} / ${ceil} XP` : `${state.xp} XP — nivel máximo`;
}

/* ---------- Hábitos: procesar días perdidos ---------- */
function reconcileHabit(id) {
  const h = state.habits[id];
  if (!h.lastDate) return;
  const gap = daysBetween(h.lastDate, todayStr());
  if (gap <= 1) return; // al día o hoy mismo
  let missed = gap - 1;
  while (missed > 0) {
    if (h.lives > 0) {
      h.lives -= 1;
    } else {
      h.streak = 0;
      h.lives = 2;
    }
    missed -= 1;
  }
}

function renderHabits() {
  const grid = document.getElementById("habits-grid");
  grid.innerHTML = "";
  HABITS.forEach(hDef => {
    reconcileHabit(hDef.id);
    const h = state.habits[hDef.id];
    const doneToday = h.lastDate === todayStr();

    const card = document.createElement("div");
    card.className = "habit";
    card.innerHTML = `
      <div class="habit-header">
        <span class="habit-label">${hDef.label}</span>
        <span class="streak-count">${h.streak}<span style="font-size:0.6em;color:var(--parchment-dim)">d</span></span>
      </div>
      <div class="lives">
        ${[0, 1].map(i => `<span class="life-dot ${i < h.lives ? "" : "spent"}"></span>`).join("")}
      </div>
      <button class="habit-check ${doneToday ? "done" : ""}" data-habit="${hDef.id}">
        ${doneToday ? "✓ hecho hoy" : "Marcar hecho hoy"}
      </button>
    `;
    grid.appendChild(card);
  });
  saveState();
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".habit-check");
  if (!btn) return;
  const id = btn.dataset.habit;
  const h = state.habits[id];
  if (h.lastDate === todayStr()) return; // ya marcado

  const wasYesterday = h.lastDate && daysBetween(h.lastDate, todayStr()) === 1;
  h.streak = wasYesterday || h.streak === 0 ? h.streak + 1 : 1;
  h.lastDate = todayStr();

  const multiplier = Math.min(2, 1 + Math.floor(h.streak / 7) * 0.1);
  const gained = Math.round(10 * multiplier);
  state.xp += gained;

  const label = HABITS.find(x => x.id === id).label;
  showChest(`+${gained} XP — racha x${h.streak}`);
  maybeChest(label);

  renderHabits();
  renderStage();
});

/* ---------- Metas macro ---------- */
function renderGoals() {
  document.getElementById("payout-current").textContent = "$" + state.payoutTotal;
  document.getElementById("payout-bar").style.width = Math.min(100, (state.payoutTotal / 1000) * 100) + "%";

  document.getElementById("bench-current").textContent = state.benchBest;
  document.getElementById("bench-bar").style.width = Math.min(100, (state.benchBest / 100) * 100) + "%";

  document.getElementById("weight-current").textContent = state.weightCurrent;
  const wPct = Math.min(100, Math.max(0, ((98 - state.weightCurrent) / (98 - 85)) * 100));
  document.getElementById("weight-bar").style.width = wPct + "%";
}

document.querySelector('[data-action="add-payout"]').addEventListener("click", () => {
  const val = parseFloat(prompt("Monto retirado en USD:"));
  if (!val || val <= 0) return;
  state.payoutTotal += val;
  state.xp += Math.round(val * 0.5); // el retiro también alimenta XP, no solo la barra
  renderGoals(); renderStage(); saveState();
  showChest(`Retiro registrado — +${Math.round(val * 0.5)} XP`);
});

document.querySelector('[data-action="add-bench"]').addEventListener("click", () => {
  const val = parseFloat(prompt("Nuevo PR de press de banca (kg):"));
  if (!val || val <= 0) return;
  if (val > state.benchBest) {
    const bonus = Math.round((val - state.benchBest) * 5);
    state.benchBest = val;
    state.xp += bonus;
    showChest(`Nuevo PR — +${bonus} XP`);
  }
  renderGoals(); renderStage(); saveState();
});

document.querySelector('[data-action="add-weight"]').addEventListener("click", () => {
  const val = parseFloat(prompt("Peso actual (kg):"));
  if (!val || val <= 0) return;
  state.weightCurrent = val;
  renderGoals(); saveState();
});

/* ---------- Trading ---------- */
document.getElementById("trade-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const account = document.getElementById("trade-account").value;
  const rules = document.getElementById("trade-rules").value;
  const result = document.getElementById("trade-result").value;
  const rr = parseFloat(document.getElementById("trade-rr").value) || 0;

  let pts = 0;
  if (rules === "yes") {
    pts += 15;
    if (result === "win" && rr >= 2) pts += 25;
  } else {
    pts -= 30;
  }
  state.xp = Math.max(0, state.xp + pts);
  state.trades.unshift({ account, rules, result, rr, pts, date: todayStr() });
  if (pts > 0) maybeChest("operación disciplinada");

  renderTradeLog(); renderStage(); saveState();
  e.target.reset();
});

function renderTradeLog() {
  const log = document.getElementById("trade-log");
  log.innerHTML = state.trades.slice(0, 12).map(t => `
    <div class="log-row">
      <span>${t.date} · ${t.account} · ${t.result}${t.rr ? " · RR " + t.rr : ""}</span>
      <span class="pts ${t.pts >= 0 ? "pos" : "neg"}">${t.pts >= 0 ? "+" : ""}${t.pts}</span>
    </div>
  `).join("");
}

/* ---------- Gimnasio ---------- */
document.getElementById("gym-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("gym-type").value;
  const note = document.getElementById("gym-note").value;
  const pts = 20;
  state.xp += pts;
  state.gymSessions.unshift({ type, note, pts, date: todayStr() });
  maybeChest("sesión completada");

  renderGymLog(); renderStage(); saveState();
  e.target.reset();
});

function renderGymLog() {
  const log = document.getElementById("gym-log");
  log.innerHTML = state.gymSessions.slice(0, 12).map(g => `
    <div class="log-row">
      <span>${g.date} · ${g.type}${g.note ? " · " + g.note : ""}</span>
      <span class="pts pos">+${g.pts}</span>
    </div>
  `).join("");
}

/* ---------- Utilidades ---------- */
document.getElementById("reset-btn").addEventListener("click", () => {
  if (!confirm("Esto borra todo el progreso guardado en este navegador. ¿Seguro?")) return;
  state = defaultState();
  saveState();
  renderAll();
});

document.getElementById("export-btn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `bitacora-backup-${todayStr()}.json`;
  a.click();
});

function renderAll() {
  renderStage();
  renderHabits();
  renderGoals();
  renderTradeLog();
  renderGymLog();
}

renderAll();
