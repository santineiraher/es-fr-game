/**
 * Repaso espaciado (Leitner 5 cajas).
 *
 * Cada par "verbo|persona" tiene su propio estado:
 *   { box, dueAt, reps, lapses, lastMs }
 *
 * Box 0: nuevo / recién fallado (intervalo corto).
 * Cualquier fallo manda el item a box 0 y suma a `lapses`.
 *
 * Datos en localStorage bajo `verbos_srs_v1`. La forma exacta de los
 * intervalos puede ajustarse vía SRS_INTERVALS sin migrar datos.
 */
(function (global) {
  const LS_KEY = "verbos_srs_v1";
  const VERSION = 1;
  const MIN_MS = 60 * 1000;
  const DAY_MS = 24 * 60 * 60 * 1000;

  /** Caja → milisegundos hasta el próximo repaso si se acierta. */
  const SRS_INTERVALS = [
    10 * MIN_MS,
    1 * DAY_MS,
    3 * DAY_MS,
    7 * DAY_MS,
    16 * DAY_MS,
    35 * DAY_MS,
  ];
  const MAX_BOX = SRS_INTERVALS.length - 1;
  const LAPSE_INTERVAL = 1 * MIN_MS;

  let state = { version: VERSION, items: {} };

  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        state = { version: VERSION, items: {} };
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        state = { version: VERSION, items: {} };
        return;
      }
      state = {
        version: parsed.version || VERSION,
        items: parsed.items && typeof parsed.items === "object" ? parsed.items : {},
      };
    } catch (e) {
      state = { version: VERSION, items: {} };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      /* quota / private mode: ignorar */
    }
  }

  function makeKey(verbFr, person) {
    return verbFr + "|" + person;
  }

  function newItem(now) {
    return { box: 0, dueAt: now, reps: 0, lapses: 0, lastMs: 0 };
  }

  function getItem(verbFr, person) {
    const k = makeKey(verbFr, person);
    return state.items[k] || null;
  }

  function record(verbFr, person, ok) {
    if (!verbFr || !person) return null;
    const now = Date.now();
    const k = makeKey(verbFr, person);
    const it = state.items[k] || newItem(now);
    it.reps = (it.reps || 0) + 1;
    it.lastMs = now;
    if (ok) {
      it.box = Math.min(MAX_BOX, (it.box || 0) + 1);
      it.dueAt = now + SRS_INTERVALS[it.box];
    } else {
      it.lapses = (it.lapses || 0) + 1;
      it.box = 0;
      it.dueAt = now + LAPSE_INTERVAL;
    }
    state.items[k] = it;
    saveState();
    return it;
  }

  /**
   * Devuelve hasta `n` ítems vencidos (dueAt <= now) presentes ya en SRS,
   * intersectados con el pool y personas permitidas, ordenados por
   * más vencido primero.
   */
  function pickDue(pool, persons, n) {
    const now = Date.now();
    const allowedVerbs = new Set(pool.map((v) => v.fr));
    const allowedPersons = new Set(persons || []);
    const due = [];
    for (const key of Object.keys(state.items)) {
      const sep = key.lastIndexOf("|");
      if (sep < 0) continue;
      const verbFr = key.slice(0, sep);
      const person = key.slice(sep + 1);
      if (!allowedVerbs.has(verbFr)) continue;
      if (allowedPersons.size && !allowedPersons.has(person)) continue;
      const it = state.items[key];
      if (it.dueAt <= now) {
        due.push({ verbFr, person, item: it });
      }
    }
    due.sort((a, b) => a.item.dueAt - b.item.dueAt);
    return due.slice(0, n || due.length);
  }

  /**
   * Devuelve hasta `n` pares (verbo, persona) que nunca han sido vistos
   * (no existen en `state.items`). Orden determinístico por pool.
   */
  function pickNew(pool, persons, n) {
    const out = [];
    const personList = persons && persons.length ? persons : ["je", "tu", "il", "nous", "vous", "ils"];
    for (const v of pool) {
      for (const p of personList) {
        if (!state.items[makeKey(v.fr, p)]) {
          out.push({ verbFr: v.fr, person: p });
          if (n && out.length >= n) return out;
        }
      }
    }
    return out;
  }

  /**
   * Estadísticas globales. `lapses_top` lista los pares con más errores
   * acumulados (sólo los que tienen lapses > 0).
   */
  function stats() {
    let dueCount = 0;
    let learning = 0; // box 0
    let young = 0;    // box 1-2
    let mature = 0;   // box 3+
    const all = [];
    const now = Date.now();
    for (const key of Object.keys(state.items)) {
      const it = state.items[key];
      if (it.dueAt <= now) dueCount++;
      if (it.box === 0) learning++;
      else if (it.box <= 2) young++;
      else mature++;
      all.push({ key, item: it });
    }
    const lapses_top = all
      .filter((x) => x.item.lapses > 0)
      .sort((a, b) => b.item.lapses - a.item.lapses || (b.item.lastMs - a.item.lastMs))
      .slice(0, 10);
    return {
      total: all.length,
      due: dueCount,
      learning,
      young,
      mature,
      lapses_top,
    };
  }

  function statusFor(verbFr, person) {
    const it = getItem(verbFr, person);
    if (!it) return "new";
    if (it.box === 0) return "learning";
    if (it.box <= 2) return "young";
    return "mature";
  }

  /** Resumen por verbo (agrega las 6 personas). */
  function verbSummary(verbFr) {
    const persons = ["je", "tu", "il", "nous", "vous", "ils"];
    let seen = 0, learning = 0, young = 0, mature = 0, lapses = 0;
    for (const p of persons) {
      const it = state.items[makeKey(verbFr, p)];
      if (!it) continue;
      seen++;
      if (it.box === 0) learning++;
      else if (it.box <= 2) young++;
      else mature++;
      lapses += it.lapses || 0;
    }
    let bucket = "new";
    if (mature === 6) bucket = "mature";
    else if (seen === 0) bucket = "new";
    else if (mature >= seen - 1 && learning === 0) bucket = "young";
    else if (learning > 0) bucket = "learning";
    else bucket = "young";
    return { seen, learning, young, mature, lapses, bucket };
  }

  function reset() {
    state = { version: VERSION, items: {} };
    saveState();
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  /**
   * Importa un JSON exportado previamente. Hace merge conservador:
   * conserva el item con `dueAt` mayor (más reciente conocimiento).
   * Devuelve `true` si la importación fue válida.
   */
  function importJSON(text, mode) {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !parsed.items) return false;
      if (mode === "replace") {
        state = { version: parsed.version || VERSION, items: parsed.items };
      } else {
        for (const k of Object.keys(parsed.items)) {
          const incoming = parsed.items[k];
          const current = state.items[k];
          if (!current) {
            state.items[k] = incoming;
          } else {
            state.items[k] = (incoming.dueAt || 0) > (current.dueAt || 0) ? incoming : current;
          }
        }
      }
      saveState();
      return true;
    } catch (e) {
      return false;
    }
  }

  loadState();

  global.VerbosSRS = {
    VERSION,
    SRS_INTERVALS,
    MAX_BOX,
    record,
    pickDue,
    pickNew,
    getItem,
    stats,
    statusFor,
    verbSummary,
    reset,
    exportJSON,
    importJSON,
  };
})(typeof window !== "undefined" ? window : globalThis);
