import { useState, useEffect, useCallback } from "react";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const DAYS = [
  {
    id: 0, label: "DÍA A", title: "VOZ &\nGRABACIÓN", emoji: "🎤", color: "#F5A623",
    tasks: [
      { id: "v1", text: "Calentamiento vocal", detail: "Labiales, zumbidos, sirenas — 5 min" },
      { id: "v2", text: "Escalas de afinación", detail: "Do mayor + relativa menor, lento" },
      { id: "v3", text: "Grabá una toma completa", detail: "Sin interrumpirte, aunque haya errores" },
      { id: "v4", text: "Escuchá la toma críticamente", detail: "1 cosa fuerte · 1 a mejorar" },
      { id: "v5", text: "Segunda toma enfocada", detail: "Aplicá lo que identificaste" },
    ],
  },
  {
    id: 1, label: "DÍA B", title: "LETRA &\nCOMPOSICIÓN", emoji: "✍️", color: "#7ED4AD",
    tasks: [
      { id: "c1", text: "Object Writing (10 min)", detail: "Un objeto, escribí sin parar" },
      { id: "c2", text: "Extraé frases clave", detail: "Subrayá lo que resuena con tu canción" },
      { id: "c3", text: "Trabajá una sección", detail: "Verso, coro o bridge — una sola" },
      { id: "c4", text: "Cantá lo que escribiste", detail: "Aunque esté crudo, cantalo sobre el beat" },
      { id: "c5", text: "Revisá estructura completa", detail: "¿Fluye? ¿Hay algo que sobre?" },
    ],
  },
  {
    id: 2, label: "DÍA C", title: "PRODUCCIÓN\n& MEZCLA", emoji: "🎛️", color: "#E06C75",
    tasks: [
      { id: "p1", text: "Revisá lo del día anterior", detail: "2 min — qué dejaste pendiente" },
      { id: "p2", text: "Trabajá beat o arreglo", detail: "Un elemento nuevo o mejorá uno existente" },
      { id: "p3", text: "Balanceá niveles principales", detail: "Kick, bajo, voz — que convivan" },
      { id: "p4", text: "Compará con referencia", detail: "¿Suena al lado de Quevedo?" },
      { id: "p5", text: "Exportá demo del día", detail: "WAV o MP3 — guardá el progreso" },
    ],
  },
];

// ─── STORAGE (localStorage para PWA) ──────────────────────────────────────────
const STORAGE_KEY = "music-ritual-v2";
const DEFAULT_STATE = {
  currentDayIndex: 0,
  checked: {},
  totalSessions: 0,
  goal: 12,
  history: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...DEFAULT_STATE };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

// ─── CELEBRATION ──────────────────────────────────────────────────────────────
function CelebrationOverlay({ day, totalSessions, goal, onContinue }) {
  const pct = Math.min(100, Math.round((totalSessions / goal) * 100));
  const nextDay = DAYS[(day.id + 1) % DAYS.length];
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(8,8,8,0.98)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "0 32px",
      animation: "fadeIn 0.35s ease",
    }}>
      <div style={{ fontSize: 72, marginBottom: 12, animation: "pop 0.4s ease" }}>
        {day.emoji}
      </div>
      <div style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "clamp(40px, 11vw, 68px)",
        color: day.color, letterSpacing: 4,
        textAlign: "center", lineHeight: 0.95, marginBottom: 6,
      }}>
        SESIÓN<br />COMPLETADA
      </div>
      <div style={{ color: "#555", fontSize: 12, letterSpacing: 3, textTransform: "uppercase", marginBottom: 36 }}>
        {day.label} · {day.title.replace("\n", " ")}
      </div>

      <div style={{
        width: "100%", maxWidth: 320, background: "#111",
        borderRadius: 4, padding: "20px 24px", marginBottom: 28,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span style={{ color: "#555", fontSize: 11, letterSpacing: 3, textTransform: "uppercase" }}>SESIONES</span>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: day.color }}>
            {totalSessions}<span style={{ color: "#333", fontSize: 18 }}>/{goal}</span>
          </span>
        </div>
        <div style={{ height: 6, background: "#1e1e1e", borderRadius: 3, overflow: "hidden" }}>
          <div style={{
            height: "100%", width: `${pct}%`,
            background: `linear-gradient(90deg, ${day.color}88, ${day.color})`,
            borderRadius: 3, transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
          }} />
        </div>
        <div style={{ marginTop: 8, color: "#444", fontSize: 11, textAlign: "right", letterSpacing: 1 }}>
          {pct}% DE LA META
        </div>
      </div>

      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ color: "#444", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>
          PRÓXIMA SESIÓN
        </div>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 3, color: "#fff" }}>
          {nextDay.label} · {nextDay.title.replace("\n", " ")}
        </div>
      </div>

      <button onClick={onContinue} style={{
        width: "100%", maxWidth: 320, padding: "18px",
        background: day.color, border: "none", color: "#0a0a0a",
        fontFamily: "'Bebas Neue', sans-serif", fontSize: 20,
        letterSpacing: 4, cursor: "pointer", borderRadius: 2,
      }}>
        CONTINUAR →
      </button>
    </div>
  );
}

// ─── GOAL EDITOR ──────────────────────────────────────────────────────────────
function GoalEditor({ goal, totalSessions, onSave, onClose }) {
  const [val, setVal] = useState(String(goal));
  const num = parseInt(val, 10);
  const valid = !isNaN(num) && num > 0 && num <= 999;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 150,
      background: "rgba(8,8,8,0.97)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "0 32px", animation: "fadeIn 0.2s ease",
    }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 48, color: "#fff", letterSpacing: 3, marginBottom: 8 }}>
        META
      </div>
      <div style={{ color: "#555", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", marginBottom: 36, textAlign: "center" }}>
        ¿Cuántas sesiones querés completar?
      </div>
      <input
        type="number" value={val} onChange={e => setVal(e.target.value)}
        min={1} max={999}
        style={{
          width: "100%", maxWidth: 200,
          background: "#111", border: "2px solid #333",
          color: "#fff", textAlign: "center",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 56, letterSpacing: 4,
          padding: "12px 0", borderRadius: 4,
          marginBottom: 12, outline: "none",
        }}
      />
      <div style={{ color: "#444", fontSize: 12, marginBottom: 36 }}>
        Ya completaste <span style={{ color: "#888" }}>{totalSessions}</span> sesiones
      </div>
      <div style={{ display: "flex", gap: 12, width: "100%", maxWidth: 320 }}>
        <button onClick={onClose} style={{
          flex: 1, padding: "16px",
          background: "transparent", border: "2px solid #222",
          color: "#555", fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 16, letterSpacing: 2, cursor: "pointer", borderRadius: 2,
        }}>CANCELAR</button>
        <button onClick={() => valid && onSave(num)} disabled={!valid} style={{
          flex: 2, padding: "16px",
          background: valid ? "#fff" : "#111",
          border: "none", color: valid ? "#0a0a0a" : "#333",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 16, letterSpacing: 2,
          cursor: valid ? "pointer" : "not-allowed", borderRadius: 2,
        }}>GUARDAR META</button>
      </div>
    </div>
  );
}

// ─── HISTORY ──────────────────────────────────────────────────────────────────
function HistoryView({ history, onClose }) {
  const recent = [...history].reverse().slice(0, 50);
  const dayColors = { 0: "#F5A623", 1: "#7ED4AD", 2: "#E06C75" };
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 150,
      background: "#0a0a0a", display: "flex", flexDirection: "column",
      animation: "fadeIn 0.2s ease", overflow: "hidden",
    }}>
      <div style={{
        padding: "48px 24px 16px",
        borderBottom: "1px solid #1a1a1a",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, color: "#fff", letterSpacing: 3 }}>
          HISTORIAL
        </div>
        <button onClick={onClose} style={{
          background: "none", border: "1px solid #222", color: "#555",
          padding: "8px 16px", fontFamily: "'DM Sans', sans-serif",
          fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
          cursor: "pointer", borderRadius: 2,
        }}>CERRAR</button>
      </div>

      <div style={{ display: "flex", padding: "16px 24px", gap: 12, borderBottom: "1px solid #1a1a1a", flexShrink: 0 }}>
        {DAYS.map(d => {
          const count = history.filter(h => h.dayId === d.id).length;
          return (
            <div key={d.id} style={{
              flex: 1, background: "#111", borderRadius: 3,
              padding: "12px 8px", textAlign: "center",
            }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{d.emoji}</div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: d.color }}>{count}</div>
              <div style={{ color: "#444", fontSize: 9, letterSpacing: 1, textTransform: "uppercase" }}>{d.label}</div>
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "8px 24px", WebkitOverflowScrolling: "touch" }}>
        {recent.length === 0 && (
          <div style={{ color: "#333", textAlign: "center", paddingTop: 48, fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
            Todavía no hay sesiones completadas
          </div>
        )}
        {recent.map((h, i) => {
          const d = new Date(h.date);
          const label = d.toLocaleDateString("es-CR", { weekday: "short", day: "numeric", month: "short" });
          const time = d.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" });
          const color = dayColors[h.dayId] ?? "#888";
          const num = history.length - i;
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 14,
              padding: "14px 0", borderBottom: "1px solid #141414",
            }}>
              <div style={{ width: 4, height: 36, borderRadius: 2, background: color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'DM Sans', sans-serif", color: "#ccc", fontSize: 14, fontWeight: 500 }}>
                  {h.dayLabel}
                </div>
                <div style={{ color: "#444", fontSize: 12, marginTop: 2 }}>{label} · {time}</div>
              </div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, letterSpacing: 2, color: "#2a2a2a" }}>
                #{num}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [state, setState] = useState(null);
  const [celebrating, setCelebrating] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setState(loadState());
  }, []);

  const update = useCallback((patch) => {
    setState(prev => {
      const next = { ...prev, ...patch };
      saveState(next);
      return next;
    });
  }, []);

  if (!state) return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#222", fontFamily: "monospace" }}>cargando...</div>
    </div>
  );

  const day = DAYS[state.currentDayIndex];
  const done = day.tasks.filter(t => state.checked[t.id]).length;
  const total = day.tasks.length;
  const allDone = done === total;
  const goalPct = Math.min(100, (state.totalSessions / state.goal) * 100);

  const handleToggle = (taskId) => {
    update({ checked: { ...state.checked, [taskId]: !state.checked[taskId] } });
  };

  const handleFinish = () => {
    if (!allDone) return;
    const newTotal = state.totalSessions + 1;
    const newHistory = [
      ...state.history,
      { date: new Date().toISOString(), dayId: day.id, dayLabel: `${day.label} · ${day.title.replace("\n", " ")}` },
    ];
    update({ totalSessions: newTotal, history: newHistory });
    setCelebrating(true);
  };

  const handleContinue = () => {
    const nextIndex = (state.currentDayIndex + 1) % DAYS.length;
    const newChecked = { ...state.checked };
    day.tasks.forEach(t => delete newChecked[t.id]);
    update({ currentDayIndex: nextIndex, checked: newChecked });
    setCelebrating(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
        html, body { background: #0a0a0a; overscroll-behavior: none; }
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes pop { 0%{transform:scale(0.4)} 80%{transform:scale(1.2)} 100%{transform:scale(1)} }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
      `}</style>

      <div style={{
        background: "#0a0a0a", minHeight: "100vh",
        maxWidth: 480, margin: "0 auto",
        paddingBottom: 56,
      }}>

        {/* ── HEADER ── */}
        <div style={{ padding: "48px 24px 20px", borderBottom: `3px solid ${day.color}` }}>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            {/* Goal ring pill */}
            <button onClick={() => setShowGoal(true)} style={{
              display: "flex", alignItems: "center", gap: 10,
              background: "#111", border: "1px solid #1e1e1e",
              borderRadius: 20, padding: "7px 14px", cursor: "pointer",
            }}>
              <div style={{ position: "relative", width: 28, height: 28 }}>
                <svg width="28" height="28" viewBox="0 0 28 28" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="14" cy="14" r="11" fill="none" stroke="#1e1e1e" strokeWidth="3" />
                  <circle cx="14" cy="14" r="11" fill="none" stroke={day.color} strokeWidth="3"
                    strokeDasharray={`${2 * Math.PI * 11}`}
                    strokeDashoffset={`${2 * Math.PI * 11 * (1 - goalPct / 100)}`}
                    strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 0.6s ease" }}
                  />
                </svg>
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: 8, color: day.color,
                }}>
                  {Math.round(goalPct)}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, color: "#fff", letterSpacing: 2, lineHeight: 1 }}>
                  {state.totalSessions}<span style={{ color: "#333", fontSize: 13 }}>/{state.goal}</span>
                </div>
                <div style={{ color: "#444", fontSize: 9, letterSpacing: 2, textTransform: "uppercase" }}>sesiones</div>
              </div>
            </button>

            <button onClick={() => setShowHistory(true)} style={{
              background: "none", border: "1px solid #1e1e1e",
              color: "#555", padding: "8px 14px",
              fontFamily: "'DM Sans', sans-serif", fontSize: 11,
              letterSpacing: 2, textTransform: "uppercase",
              cursor: "pointer", borderRadius: 2,
            }}>
              HISTORIAL
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ color: "#333", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", marginBottom: 6 }}>
                RITUAL MUSICAL
              </div>
              <div style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "clamp(50px, 14vw, 76px)",
                color: day.color, lineHeight: 0.88,
                letterSpacing: 2, whiteSpace: "pre-line",
              }}>
                {day.title}
              </div>
            </div>
            <div style={{ fontSize: 52, lineHeight: 1, marginTop: 8 }}>{day.emoji}</div>
          </div>

          <div style={{ display: "flex", gap: 6, marginTop: 22 }}>
            {DAYS.map((d, i) => (
              <div key={d.id} style={{ flex: 1 }}>
                <div style={{
                  height: 4, borderRadius: 2,
                  background: i === state.currentDayIndex ? d.color : "#1a1a1a",
                  transition: "background 0.3s",
                }} />
                <div style={{
                  fontSize: 9, letterSpacing: 2, textTransform: "uppercase",
                  fontFamily: "'DM Sans', sans-serif",
                  color: i === state.currentDayIndex ? d.color : "#262626",
                  marginTop: 5,
                  textAlign: i === 0 ? "left" : i === 2 ? "right" : "center",
                }}>
                  {d.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── PROGRESS ── */}
        <div style={{ padding: "18px 24px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ color: "#333", fontSize: 10, letterSpacing: 3, textTransform: "uppercase" }}>PROGRESO</span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, color: done > 0 ? day.color : "#262626" }}>
              {done}/{total}
            </span>
          </div>
          <div style={{ height: 5, background: "#141414", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${(done / total) * 100}%`,
              background: day.color, borderRadius: 3,
              transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
            }} />
          </div>
        </div>

        {/* ── TASKS ── */}
        <div style={{ padding: "4px 24px 0" }}>
          {day.tasks.map(task => {
            const isChecked = !!state.checked[task.id];
            return (
              <div key={task.id} onClick={() => handleToggle(task.id)} style={{
                display: "flex", alignItems: "flex-start", gap: 16,
                padding: "17px 0", borderBottom: "1px solid #131313",
                cursor: "pointer", opacity: isChecked ? 0.35 : 1,
                transition: "opacity 0.2s",
              }}>
                <div style={{
                  width: 22, height: 22, minWidth: 22,
                  border: `2px solid ${isChecked ? day.color : "#242424"}`,
                  borderRadius: 3, background: isChecked ? day.color : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s", marginTop: 2,
                }}>
                  {isChecked && (
                    <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                      <path d="M1 4.5L4 7.5L10 1" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <div>
                  <div style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500,
                    color: isChecked ? "#2e2e2e" : "#ddd",
                    textDecoration: isChecked ? "line-through" : "none",
                    transition: "all 0.2s", marginBottom: 3,
                  }}>
                    {task.text}
                  </div>
                  <div style={{ color: "#3e3e3e", fontSize: 12 }}>{task.detail}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── FINISH ── */}
        <div style={{ padding: "28px 24px 0" }}>
          <button onClick={handleFinish} disabled={!allDone} style={{
            width: "100%", padding: "19px",
            background: allDone ? day.color : "#0e0e0e",
            border: `2px solid ${allDone ? day.color : "#1a1a1a"}`,
            color: allDone ? "#0a0a0a" : "#262626",
            fontFamily: "'Bebas Neue', sans-serif", fontSize: 20,
            letterSpacing: 4, cursor: allDone ? "pointer" : "not-allowed",
            borderRadius: 2, transition: "all 0.3s",
          }}>
            {allDone ? `TERMINAR SESIÓN ${day.emoji}` : `FALTAN ${total - done} EJERCICIO${total - done !== 1 ? "S" : ""}`}
          </button>
        </div>

        {/* ── RESET LINKS ── */}
        <div style={{ textAlign: "center", padding: "18px 24px 0", display: "flex", justifyContent: "center", gap: 6, alignItems: "center" }}>
          <button onClick={() => {
            if (!confirm("¿Resetear el día actual?")) return;
            const newChecked = { ...state.checked };
            day.tasks.forEach(t => delete newChecked[t.id]);
            update({ checked: newChecked });
          }} style={{
            background: "none", border: "none", color: "#262626",
            fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
            cursor: "pointer", textDecoration: "underline",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            Resetear día
          </button>
          <span style={{ color: "#1a1a1a" }}>·</span>
          <button onClick={() => {
            if (!confirm(`¿Borrar TODO el progreso?\n${state.totalSessions} sesiones · historial completo\n\nNo se puede deshacer.`)) return;
            if (!confirm("¿Seguro? Se borra todo.")) return;
            const fresh = { ...DEFAULT_STATE, goal: state.goal };
            saveState(fresh);
            setState(fresh);
          }} style={{
            background: "none", border: "none", color: "#262626",
            fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
            cursor: "pointer", textDecoration: "underline",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            Reiniciar todo
          </button>
        </div>
      </div>

      {celebrating && (
        <CelebrationOverlay
          day={day} totalSessions={state.totalSessions}
          goal={state.goal} onContinue={handleContinue}
        />
      )}
      {showGoal && (
        <GoalEditor
          goal={state.goal} totalSessions={state.totalSessions}
          onSave={n => { update({ goal: n }); setShowGoal(false); }}
          onClose={() => setShowGoal(false)}
        />
      )}
      {showHistory && (
        <HistoryView history={state.history} onClose={() => setShowHistory(false)} />
      )}
    </>
  );
}
