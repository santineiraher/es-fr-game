/**
 * Niveles, construcciones, juego UI, referencia, repaso SRS y progreso.
 *
 * Dos modos de práctica:
 *   - gameMode: progresión por niveles fijos con racha y desbloqueo.
 *   - srsMode:  repaso espaciado que prioriza ítems vencidos del SRS.
 *
 * Toda respuesta (en cualquier modo) se registra en VerbosSRS, de modo
 * que el progreso se acumula incluso mientras se completan los niveles.
 */
(function () {
  const LS_LEVEL = "verbos_max_unlocked_level";
  const LS_ACCENT = "verbos_accent_strict";

  const PERSONS = ["je", "tu", "il", "nous", "vous", "ils"];

  const PERSON_ES = {
    je: "yo",
    tu: "tú",
    il: "él / ella / uno",
    nous: "nosotros / nosotras",
    vous: "vosotros / ustedes",
    ils: "ellos / ellas",
  };

  /** 18 niveles: grupos, personas, construcciones mezcladas al subir. */
  const LEVELS = [
    { id: 1, title: "1er grupo (-er) — je", allowedGroups: ["regular_er"], allowedPersons: ["je"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 2, title: "1er grupo (-er) — tu", allowedGroups: ["regular_er"], allowedPersons: ["tu"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 3, title: "1er grupo (-er) — il/elle", allowedGroups: ["regular_er"], allowedPersons: ["il"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 4, title: "1er grupo (-er) — nous", allowedGroups: ["regular_er"], allowedPersons: ["nous"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 5, title: "1er grupo (-er) — vous", allowedGroups: ["regular_er"], allowedPersons: ["vous"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 6, title: "1er grupo (-er) — ils/elles", allowedGroups: ["regular_er"], allowedPersons: ["ils"], allowedConstructions: ["infinitive_person"], streakToPass: 5 },
    { id: 7, title: "1er grupo (-er) — persona al azar", allowedGroups: ["regular_er"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person"], streakToPass: 6 },
    { id: 8, title: "1er grupo: gloss → forma (je–il)", allowedGroups: ["regular_er"], allowedPersons: ["je", "tu", "il"], allowedConstructions: ["gloss_person"], streakToPass: 6 },
    { id: 9, title: "2e grupo (-re)", allowedGroups: ["regular_re"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person"], streakToPass: 6 },
    { id: 10, title: "2e grupo (-ir en -iss-)", allowedGroups: ["regular_ir"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person"], streakToPass: 6 },
    { id: 11, title: "-er y -re mezclados", allowedGroups: ["regular_er", "regular_re"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person"], streakToPass: 7 },
    { id: 12, title: "-er, -re e -ir", allowedGroups: ["regular_er", "regular_re", "regular_ir"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person"], streakToPass: 7 },
    { id: 13, title: "Irregulares esenciales (yo–él)", allowedGroups: ["irregular"], allowedPersons: ["je", "tu", "il"], allowedConstructions: ["infinitive_person", "gloss_person"], streakToPass: 7 },
    { id: 14, title: "Irregulares — todas las personas", allowedGroups: ["irregular"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person"], streakToPass: 8 },
    { id: 15, title: "Mezcla general + huecos", allowedGroups: ["regular_er", "regular_re", "regular_ir", "irregular"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person", "cloze"], streakToPass: 8 },
    { id: 16, title: "Huecos y elección múltiple", allowedGroups: ["regular_er", "regular_re", "regular_ir", "irregular"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["gloss_person", "cloze", "mcq"], streakToPass: 8 },
    { id: 17, title: "Repaso duro: todo mezclado", allowedGroups: ["regular_er", "regular_re", "regular_ir", "irregular"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person", "cloze", "mcq"], streakToPass: 9 },
    { id: 18, title: "Maestro del presente", allowedGroups: ["regular_er", "regular_re", "regular_ir", "irregular"], allowedPersons: ["je", "tu", "il", "nous", "vous", "ils"], allowedConstructions: ["infinitive_person", "gloss_person", "cloze", "mcq"], streakToPass: 10 },
  ];

  let expandedVerbs = [];
  let clozeByLemma = {};
  let currentLevelId = 1;
  let maxUnlocked = 1;
  let streak = 0;
  let score = 0;
  let round = null;
  let answered = false;
  let accentStrict = false;

  let srsRound = null;
  let srsAnswered = false;
  let srsStreak = 0;

  function el(id) {
    return document.getElementById(id);
  }

  function loadStorage() {
    try {
      const m = parseInt(localStorage.getItem(LS_LEVEL) || "1", 10);
      maxUnlocked = Number.isFinite(m) && m >= 1 ? Math.min(LEVELS.length, m) : 1;
    } catch (e) {
      maxUnlocked = 1;
    }
    try {
      accentStrict = localStorage.getItem(LS_ACCENT) === "1";
    } catch (e2) {
      accentStrict = false;
    }
  }

  function saveMaxUnlocked() {
    try {
      localStorage.setItem(LS_LEVEL, String(maxUnlocked));
    } catch (e) {
      /* ignore */
    }
  }

  function saveAccent() {
    try {
      localStorage.setItem(LS_ACCENT, accentStrict ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  }

  function buildClozeIndex() {
    clozeByLemma = {};
    const patch = window.VERBOS_CLOZE_PATCH || [];
    patch.forEach((row) => {
      if (!clozeByLemma[row.fr]) clozeByLemma[row.fr] = [];
      clozeByLemma[row.fr].push(row);
    });
  }

  function clozeRowsForVerb(verb) {
    const direct = clozeByLemma[verb.fr] || [];
    if (direct.length) return direct;
    if (verb.conjugateAs) return clozeByLemma[verb.conjugateAs] || [];
    return [];
  }

  function getLevel() {
    return LEVELS.find((L) => L.id === currentLevelId) || LEVELS[0];
  }

  function verbPool(level) {
    return expandedVerbs.filter((v) => level.allowedGroups.indexOf(v.group) !== -1);
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickPerson(level) {
    return pickRandom(level.allowedPersons);
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function buildPromptHtml(construction, verb, person, clozeRow, tagHtml) {
    const pFr = `<strong>${person}</strong> <span class="muted">(${PERSON_ES[person]})</span>`;
    const tag = tagHtml || "";
    if (construction === "infinitive_person") {
      return `<p class="game-lead">${tag}Conjuga el verbo francés <strong>${escapeHtml(verb.fr)}</strong> en ${pFr} <span class="muted">(presente de indicativo).</span></p>`;
    }
    if (construction === "gloss_person") {
      return `<p class="game-lead">${tag}Traduce a francés: verbo en español <strong>${escapeHtml(verb.es)}</strong> — forma para ${pFr}. <span class="muted">Escribe solo la forma conjugada (sin pronombre).</span></p>`;
    }
    if (construction === "cloze" && clozeRow) {
      const s = clozeRow.sentence.replace("____", "<span class='blank'>____</span>");
      return `<p class="game-lead">${tag}Completa en <strong>presente</strong> (persona: ${pFr}):</p><p class="game-cloze">${s}</p>`;
    }
    if (construction === "mcq") {
      return `<p class="game-lead">${tag}Elige la forma correcta del verbo <strong>${escapeHtml(verb.fr)}</strong> (${escapeHtml(verb.es)}) para ${pFr}.</p>`;
    }
    return "";
  }

  function buildMcq(correctVerb, person, pool) {
    const correct = window.VerbosConjugate.getExpectedForm(correctVerb, person);
    const wrongs = [];
    const used = new Set([correct]);
    for (let i = 0; i < 30 && wrongs.length < 3; i++) {
      const v = pickRandom(pool);
      const p = Math.random() < 0.35 ? pickRandom(PERSONS) : person;
      const w = window.VerbosConjugate.getExpectedForm(v, p);
      if (!used.has(w)) {
        used.add(w);
        wrongs.push(w);
      }
    }
    while (wrongs.length < 3) {
      wrongs.push(correct + " (" + wrongs.length + ")");
    }
    const opts = [correct, ...wrongs.slice(0, 3)];
    shuffle(opts);
    return opts;
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  }

  // ===== Modo Juego (niveles) =====

  function nextRound(depth) {
    depth = depth || 0;
    if (depth > 50) {
      el("gamePrompt").innerHTML = "<p>No se pudo generar un ejercicio. Cambia de nivel.</p>";
      return;
    }
    const level = getLevel();
    const pool = verbPool(level);
    if (!pool.length) {
      el("gamePrompt").innerHTML = "<p>No hay verbos para este nivel.</p>";
      return;
    }
    let verb = pickRandom(pool);
    let person = pickPerson(level);
    let usable = level.allowedConstructions.filter((c) => {
      if (c !== "cloze") return true;
      const arr = clozeRowsForVerb(verb).filter((r) => r.person === person);
      return arr.length > 0;
    });
    if (!usable.length) usable = ["infinitive_person"];
    if (usable.indexOf("cloze") === -1 && level.allowedConstructions.indexOf("cloze") !== -1) {
      for (let i = 0; i < 12; i++) {
        verb = pickRandom(pool);
        person = pickPerson(level);
        usable = level.allowedConstructions.filter((c) => {
          if (c !== "cloze") return true;
          const arr = clozeRowsForVerb(verb).filter((r) => r.person === person);
          return arr.length > 0;
        });
        if (usable.length) break;
      }
    }
    if (!usable.length) usable = ["infinitive_person"];
    const construction = pickRandom(usable);

    let clozeRow = null;
    if (construction === "cloze") {
      const arr = clozeRowsForVerb(verb).filter((r) => r.person === person);
      clozeRow = arr.length ? pickRandom(arr) : null;
      if (!clozeRow) {
        return nextRound(depth + 1);
      }
    }

    let mcqOptions = null;
    if (construction === "mcq") {
      mcqOptions = buildMcq(verb, person, pool);
    }

    round = { verb, person, construction, clozeRow, mcqOptions };
    answered = false;
    el("gameAnswer").value = "";
    el("gameAnswer").disabled = construction === "mcq";
    el("gameFeedback").textContent = "";
    el("gameFeedback").className = "game-feedback";
    el("gameMcq").innerHTML = "";
    el("gameMcq").classList.add("hidden");

    el("gamePrompt").innerHTML = buildPromptHtml(construction, verb, person, clozeRow, "");
    if (construction === "mcq" && mcqOptions) {
      el("gameMcq").classList.remove("hidden");
      mcqOptions.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "secondary game-mcq-btn";
        b.textContent = opt;
        b.dataset.value = opt;
        b.addEventListener("click", () => submitMcq(opt));
        el("gameMcq").appendChild(b);
      });
    }
    updateHud();
  }

  function submitMcq(val) {
    if (!round || answered) return;
    checkAnswer(val);
  }

  function checkAnswer(raw) {
    if (!round || answered) return;
    const expected = window.VerbosConjugate.getExpectedForm(round.verb, round.person);
    const ok = window.VerbosConjugate.answersMatch(expected, raw, accentStrict);
    answered = true;
    const fb = el("gameFeedback");
    if (ok) {
      streak++;
      score++;
      fb.textContent = "Correcto.";
      fb.className = "game-feedback ok";
      tryUnlock();
    } else {
      streak = 0;
      el("gameUnlockNote").textContent = "";
      fb.innerHTML = `Incorrecto. La forma correcta es <strong>${escapeHtml(expected)}</strong>.`;
      if (round.construction === "gloss_person" || round.construction === "cloze" || round.construction === "mcq") {
        fb.innerHTML += ` <span class="muted">(Infinitivo francés: ${escapeHtml(round.verb.fr)})</span>`;
      }
      fb.className = "game-feedback bad";
    }
    if (window.VerbosSRS) {
      window.VerbosSRS.record(round.verb.fr, round.person, ok);
    }
    updateHud();
    el("gameMcq").querySelectorAll("button").forEach(function (b) {
      b.disabled = true;
    });
  }

  function tryUnlock() {
    const level = getLevel();
    if (streak >= level.streakToPass && currentLevelId === maxUnlocked && maxUnlocked < LEVELS.length) {
      maxUnlocked = currentLevelId + 1;
      saveMaxUnlocked();
      populateLevelSelect();
      el("gameUnlockNote").textContent = `¡Nivel desbloqueado! Ahora puedes jugar hasta el nivel ${maxUnlocked}.`;
    } else if (streak < level.streakToPass) {
      el("gameUnlockNote").textContent = "";
    }
  }

  function updateHud() {
    el("gameStreak").textContent = String(streak);
    el("gameScore").textContent = String(score);
    const level = getLevel();
    el("gameStreakTarget").textContent = String(level.streakToPass);
    el("gameLevelLabel").textContent = `Nivel ${level.id} — ${level.title}`;
  }

  function populateLevelSelect() {
    const sel = el("gameLevelSelect");
    sel.innerHTML = "";
    LEVELS.forEach((L) => {
      const o = document.createElement("option");
      o.value = String(L.id);
      o.textContent = `${L.id}. ${L.title}`;
      o.disabled = L.id > maxUnlocked;
      sel.appendChild(o);
    });
    sel.value = String(Math.min(currentLevelId, maxUnlocked));
  }

  function onLevelChange() {
    currentLevelId = parseInt(el("gameLevelSelect").value, 10) || 1;
    streak = 0;
    el("gameUnlockNote").textContent = "";
    nextRound();
  }

  function onCheck() {
    if (!round || answered) return;
    if (round.construction === "mcq") return;
    checkAnswer(el("gameAnswer").value);
  }

  function onNext() {
    nextRound();
  }

  function onAccentToggle(evt) {
    const src = evt && evt.target ? evt.target : el("accentStrict");
    accentStrict = !!(src && src.checked);
    const other = src && src.id === "accentStrict" ? el("accentStrictSrs") : el("accentStrict");
    if (other) other.checked = accentStrict;
    saveAccent();
  }

  // ===== Modo Repaso (SRS) =====

  function pickSrsItem() {
    const srs = window.VerbosSRS;
    if (!srs || !expandedVerbs.length) return null;
    const persons = PERSONS;
    const due = srs.pickDue(expandedVerbs, persons, 40);
    if (due.length && Math.random() < 0.8) {
      const head = due.slice(0, Math.min(due.length, 8));
      const choice = pickRandom(head);
      return { verbFr: choice.verbFr, person: choice.person, tag: "repaso" };
    }
    const fresh = srs.pickNew(expandedVerbs, persons, 60);
    if (fresh.length) {
      const choice = pickRandom(fresh);
      return { verbFr: choice.verbFr, person: choice.person, tag: "nuevo" };
    }
    if (due.length) {
      const choice = due[0];
      return { verbFr: choice.verbFr, person: choice.person, tag: "repaso" };
    }
    const v = pickRandom(expandedVerbs);
    const p = pickRandom(persons);
    return { verbFr: v.fr, person: p, tag: "extra" };
  }

  function nextSrsRound() {
    if (!expandedVerbs.length) return;
    const pick = pickSrsItem();
    if (!pick) {
      el("srsPrompt").innerHTML = "<p>No hay verbos cargados.</p>";
      return;
    }
    const verb = expandedVerbs.find((v) => v.fr === pick.verbFr) || expandedVerbs[0];
    const person = pick.person;

    const constructions = ["infinitive_person", "gloss_person", "mcq"];
    const clozeArr = clozeRowsForVerb(verb).filter((r) => r.person === person);
    if (clozeArr.length) constructions.push("cloze");
    const construction = pickRandom(constructions);

    let clozeRow = null;
    if (construction === "cloze") clozeRow = pickRandom(clozeArr);
    let mcqOptions = null;
    if (construction === "mcq") mcqOptions = buildMcq(verb, person, expandedVerbs);

    srsRound = { verb, person, construction, clozeRow, mcqOptions, tag: pick.tag };
    srsAnswered = false;

    el("srsAnswer").value = "";
    el("srsAnswer").disabled = construction === "mcq";
    el("srsFeedback").textContent = "";
    el("srsFeedback").className = "game-feedback";
    el("srsMcq").innerHTML = "";
    el("srsMcq").classList.add("hidden");

    const tagHtml = pick.tag === "nuevo"
      ? '<span class="srs-tag srs-tag-new">nuevo</span> '
      : pick.tag === "repaso"
      ? '<span class="srs-tag srs-tag-review">repaso</span> '
      : "";

    el("srsPrompt").innerHTML = buildPromptHtml(construction, verb, person, clozeRow, tagHtml);

    if (construction === "mcq" && mcqOptions) {
      el("srsMcq").classList.remove("hidden");
      mcqOptions.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "secondary game-mcq-btn";
        b.textContent = opt;
        b.dataset.value = opt;
        b.addEventListener("click", () => srsSubmitMcq(opt));
        el("srsMcq").appendChild(b);
      });
    }
    renderSrsStats();
  }

  function srsSubmitMcq(val) {
    if (!srsRound || srsAnswered) return;
    srsCheckAnswer(val);
  }

  function srsCheckAnswer(raw) {
    if (!srsRound || srsAnswered) return;
    const expected = window.VerbosConjugate.getExpectedForm(srsRound.verb, srsRound.person);
    const ok = window.VerbosConjugate.answersMatch(expected, raw, accentStrict);
    srsAnswered = true;
    const fb = el("srsFeedback");
    if (ok) {
      srsStreak++;
      fb.textContent = "Correcto.";
      fb.className = "game-feedback ok";
    } else {
      srsStreak = 0;
      fb.innerHTML = `Incorrecto. La forma correcta es <strong>${escapeHtml(expected)}</strong>.`;
      if (srsRound.construction === "gloss_person" || srsRound.construction === "cloze" || srsRound.construction === "mcq") {
        fb.innerHTML += ` <span class="muted">(Infinitivo francés: ${escapeHtml(srsRound.verb.fr)})</span>`;
      }
      fb.className = "game-feedback bad";
    }
    if (window.VerbosSRS) {
      window.VerbosSRS.record(srsRound.verb.fr, srsRound.person, ok);
    }
    el("srsMcq").querySelectorAll("button").forEach(function (b) {
      b.disabled = true;
    });
    renderSrsStats();
  }

  function onSrsCheck() {
    if (!srsRound || srsAnswered) return;
    if (srsRound.construction === "mcq") return;
    srsCheckAnswer(el("srsAnswer").value);
  }

  function onSrsNext() {
    nextSrsRound();
  }

  function renderSrsStats() {
    const stats = window.VerbosSRS ? window.VerbosSRS.stats() : { due: 0, learning: 0, young: 0, mature: 0, total: 0 };
    el("srsDue").textContent = String(stats.due);
    el("srsLearning").textContent = String(stats.learning);
    el("srsYoung").textContent = String(stats.young);
    el("srsMature").textContent = String(stats.mature);
    el("srsStreak").textContent = String(srsStreak);
  }

  function onSrsReset() {
    if (!window.VerbosSRS) return;
    if (!confirm("¿Borrar todo tu progreso de repaso espaciado? Esta acción no se puede deshacer.")) return;
    window.VerbosSRS.reset();
    srsStreak = 0;
    renderSrsStats();
    renderProgressView();
    nextSrsRound();
  }

  function onSrsExport() {
    if (!window.VerbosSRS) return;
    const data = window.VerbosSRS.exportJSON();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `verbos-progreso-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function onSrsImport(evt) {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      const text = String(reader.result || "");
      const ok = window.VerbosSRS && window.VerbosSRS.importJSON(text, "merge");
      alert(ok ? "Progreso importado correctamente." : "El archivo no es válido.");
      if (ok) {
        renderSrsStats();
        renderProgressView();
      }
    };
    reader.readAsText(file);
    evt.target.value = "";
  }

  // ===== Modo Progreso =====

  const STATUS_LABEL = {
    new: "Nuevo",
    learning: "Aprendiendo",
    young: "Joven",
    mature: "Dominado",
  };

  function renderProgressView() {
    if (!expandedVerbs.length) return;
    const srs = window.VerbosSRS;
    const stats = srs ? srs.stats() : null;
    if (stats) {
      el("progressDue").textContent = String(stats.due);
      el("progressLearning").textContent = String(stats.learning);
      el("progressYoung").textContent = String(stats.young);
      el("progressMature").textContent = String(stats.mature);
      el("progressTotal").textContent = String(stats.total);
    }

    const tbody = el("progressTableBody");
    tbody.innerHTML = "";
    const rows = expandedVerbs.map((v) => {
      const summary = srs ? srs.verbSummary(v.fr) : { seen: 0, lapses: 0, bucket: "new", learning: 0, young: 0, mature: 0 };
      return { verb: v, summary };
    });
    rows.sort((a, b) => {
      if (b.summary.lapses !== a.summary.lapses) return b.summary.lapses - a.summary.lapses;
      return a.verb.es.localeCompare(b.verb.es, "es");
    });
    rows.forEach(({ verb, summary }) => {
      const tr = document.createElement("tr");
      tr.dataset.bucket = summary.bucket;
      const cells = [
        verb.es,
        verb.fr,
        STATUS_LABEL[summary.bucket] || summary.bucket,
        `${summary.mature}/6`,
        String(summary.lapses),
      ];
      cells.forEach((text, i) => {
        const td = document.createElement("td");
        td.textContent = text;
        if (i === 2) td.className = "progress-bucket bucket-" + summary.bucket;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    const top = el("progressHardList");
    top.innerHTML = "";
    const hard = rows.filter((r) => r.summary.lapses > 0).slice(0, 10);
    if (!hard.length) {
      top.innerHTML = '<li class="muted">Aún no hay errores registrados. ¡Practica un poco en Repaso o Juego!</li>';
    } else {
      hard.forEach(({ verb, summary }) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${escapeHtml(verb.fr)}</strong> <span class="muted">(${escapeHtml(verb.es)})</span> — ${summary.lapses} fallo${summary.lapses === 1 ? "" : "s"}`;
        top.appendChild(li);
      });
    }
  }

  // ===== Referencia (sin cambios funcionales) =====

  function renderReferenceTable() {
    const tbody = el("refTableBody");
    tbody.innerHTML = "";
    const labels = window.VERBOS_GROUP_LABELS || {};
    expandedVerbs.forEach((v) => {
      const tr = document.createElement("tr");
      tr.dataset.group = v.group;
      tr.dataset.q = (v.es + " " + v.fr + " " + (labels[v.group] || "")).toLowerCase();
      const cells = [
        v.es,
        v.fr,
        labels[v.group] || v.group,
        v.present.je,
        v.present.tu,
        v.present.il,
        v.present.nous,
        v.present.vous,
        v.present.ils,
      ];
      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function filterReferenceTable() {
    const g = el("refGroupFilter").value;
    const q = (el("refSearch").value || "").toLowerCase().trim();
    document.querySelectorAll("#refTableBody tr").forEach((tr) => {
      const okG = !g || tr.dataset.group === g;
      const okQ = !q || (tr.dataset.q && tr.dataset.q.includes(q));
      tr.style.display = okG && okQ ? "" : "none";
    });
  }

  function initGame(expanded) {
    expandedVerbs = expanded;
    buildClozeIndex();
    loadStorage();
    currentLevelId = 1;
    streak = 0;
    score = 0;
    el("accentStrict").checked = accentStrict;
    el("accentStrict").addEventListener("change", onAccentToggle);
    if (el("accentStrictSrs")) {
      el("accentStrictSrs").checked = accentStrict;
      el("accentStrictSrs").addEventListener("change", onAccentToggle);
    }
    el("gameLevelSelect").addEventListener("change", onLevelChange);
    el("gameCheck").addEventListener("click", onCheck);
    el("gameNext").addEventListener("click", onNext);
    el("gameAnswer").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !answered) onCheck();
    });
    el("refGroupFilter").addEventListener("change", filterReferenceTable);
    el("refSearch").addEventListener("input", filterReferenceTable);

    if (el("srsCheck")) el("srsCheck").addEventListener("click", onSrsCheck);
    if (el("srsNext")) el("srsNext").addEventListener("click", onSrsNext);
    if (el("srsReset")) el("srsReset").addEventListener("click", onSrsReset);
    if (el("srsExport")) el("srsExport").addEventListener("click", onSrsExport);
    if (el("srsImportInput")) el("srsImportInput").addEventListener("change", onSrsImport);
    if (el("srsAnswer")) {
      el("srsAnswer").addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !srsAnswered) onSrsCheck();
      });
    }

    populateLevelSelect();
    renderReferenceTable();
    nextRound();
  }

  function setMode(mode) {
    ["flashcardMode", "listMode", "refMode", "gameMode", "srsMode", "progressMode"].forEach((id) => {
      const node = el(id);
      if (node) node.classList.add("hidden");
    });
    const target = el(mode);
    if (target) target.classList.remove("hidden");
    if (mode === "srsMode") {
      if (!srsRound) nextSrsRound();
      else renderSrsStats();
    } else if (mode === "progressMode") {
      renderProgressView();
    }
  }

  window.VerbosGame = {
    LEVELS,
    initGame,
    setMode,
    filterReferenceTable,
    nextRound,
    nextSrsRound,
    renderProgressView,
    populateLevelSelect,
  };
})();
