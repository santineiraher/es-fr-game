/**
 * Flashcards + list: uses expanded verb list from window.VERBOS_VERBS_EXPANDED
 */
(function () {
  let verbs = [];
  let current = 0;
  let flipped = false;

  function el(id) {
    return document.getElementById(id);
  }

  function setVerbs(v) {
    verbs = v || [];
    current = Math.min(current, Math.max(0, verbs.length - 1));
  }

  function updateCard() {
    if (!verbs.length) return;
    const v = verbs[current];
    el("front").textContent = v.es;
    el("back").textContent = v.fr;
    el("cardInner").classList.remove("flipped");
    flipped = false;
  }

  function flipCard() {
    if (!verbs.length) return;
    el("cardInner").classList.toggle("flipped");
    flipped = !flipped;
  }

  function nextCard() {
    if (!verbs.length) return;
    current = (current + 1) % verbs.length;
    updateCard();
  }

  function prevCard() {
    if (!verbs.length) return;
    current = (current - 1 + verbs.length) % verbs.length;
    updateCard();
  }

  function randomCard() {
    if (!verbs.length) return;
    current = Math.floor(Math.random() * verbs.length);
    updateCard();
  }

  function renderList() {
    const container = el("listMode");
    container.innerHTML = "";
    verbs.forEach((v) => {
      const div = document.createElement("div");
      div.className = "verb";
      div.innerHTML = `<span>${escapeHtml(v.es)}</span><span>${escapeHtml(v.fr)}</span>`;
      container.appendChild(div);
    });
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function filterList() {
    const value = el("search").value.toLowerCase();
    document.querySelectorAll("#listMode .verb").forEach((row) => {
      row.style.display = row.innerText.toLowerCase().includes(value) ? "flex" : "none";
    });
  }

  function initFlashcards(expandedVerbs) {
    setVerbs(expandedVerbs);
    updateCard();
    renderList();
  }

  window.VerbosFlashcards = {
    initFlashcards,
    updateCard,
    flipCard,
    nextCard,
    prevCard,
    randomCard,
    renderList,
    filterList,
    setVerbs,
  };
})();
