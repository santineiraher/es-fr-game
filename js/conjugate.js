/**
 * Présent de l'indicatif: resolve full paradigm, normalize answers, compare.
 */
(function (global) {
  const PERSONS = ["je", "tu", "il", "nous", "vous", "ils"];

  function fixJe(p) {
    const o = {};
    for (const k of PERSONS) {
      if (p[k] !== undefined) o[k] = p[k];
      else if (k === "je" && p.j !== undefined) o.je = p.j;
    }
    return o;
  }

  /** Lemmas that are not predictable from group + spelling alone. */
  const IRREGULAR_PRESENT = {
    être: { je: "suis", tu: "es", il: "est", nous: "sommes", vous: "êtes", ils: "sont" },
    avoir: { je: "ai", tu: "as", il: "a", nous: "avons", vous: "avez", ils: "ont" },
    aller: { je: "vais", tu: "vas", il: "va", nous: "allons", vous: "allez", ils: "vont" },
    faire: { je: "fais", tu: "fais", il: "fait", nous: "faisons", vous: "faites", ils: "font" },
    dire: { je: "dis", tu: "dis", il: "dit", nous: "disons", vous: "dites", ils: "disent" },
    voir: { je: "vois", tu: "vois", il: "voit", nous: "voyons", vous: "voyez", ils: "voient" },
    savoir: { je: "sais", tu: "sais", il: "sait", nous: "savons", vous: "savez", ils: "savent" },
    pouvoir: { je: "peux", tu: "peux", il: "peut", nous: "pouvons", vous: "pouvez", ils: "peuvent" },
    vouloir: { je: "veux", tu: "veux", il: "veut", nous: "voulons", vous: "voulez", ils: "veulent" },
    devoir: { je: "dois", tu: "dois", il: "doit", nous: "devons", vous: "devez", ils: "doivent" },
    venir: { je: "viens", tu: "viens", il: "vient", nous: "venons", vous: "venez", ils: "viennent" },
    survenir: { je: "surviens", tu: "surviens", il: "survient", nous: "survenons", vous: "survenez", ils: "surviennent" },
    tenir: { je: "tiens", tu: "tiens", il: "tient", nous: "tenons", vous: "tenez", ils: "tiennent" },
    mettre: { je: "mets", tu: "mets", il: "met", nous: "mettons", vous: "mettez", ils: "mettent" },
    prendre: { je: "prends", tu: "prends", il: "prend", nous: "prenons", vous: "prenez", ils: "prennent" },
    apprendre: { je: "apprends", tu: "apprends", il: "apprend", nous: "apprenons", vous: "apprenez", ils: "apprennent" },
    reprendre: { je: "reprends", tu: "reprends", il: "reprend", nous: "reprenons", vous: "reprenez", ils: "reprennent" },
    comprendre: { je: "comprends", tu: "comprends", il: "comprend", nous: "comprenons", vous: "comprenez", ils: "comprennent" },
    connaître: { je: "connais", tu: "connais", il: "connaît", nous: "connaissons", vous: "connaissez", ils: "connaissent" },
    paraître: { je: "parais", tu: "parais", il: "paraît", nous: "paraissons", vous: "paraissez", ils: "paraissent" },
    apparaître: { je: "apparais", tu: "apparais", il: "apparaît", nous: "apparaissons", vous: "apparaissez", ils: "apparaissent" },
    reconnaître: { je: "reconnais", tu: "reconnais", il: "reconnaît", nous: "reconnaissons", vous: "reconnaissez", ils: "reconnaissent" },
    croire: { je: "crois", tu: "crois", il: "croit", nous: "croyons", vous: "croyez", ils: "croient" },
    recevoir: { je: "reçois", tu: "reçois", il: "reçoit", nous: "recevons", vous: "recevez", ils: "reçoivent" },
    boire: { je: "bois", tu: "bois", il: "boit", nous: "buvons", vous: "buvez", ils: "boivent" },
    vivre: { je: "vis", tu: "vis", il: "vit", nous: "vivons", vous: "vivez", ils: "vivent" },
    suivre: { je: "suis", tu: "suis", il: "suit", nous: "suivons", vous: "suivez", ils: "suivent" },
    écrire: { je: "écris", tu: "écris", il: "écrit", nous: "écrivons", vous: "écrivez", ils: "écrivent" },
    lire: { je: "lis", tu: "lis", il: "lit", nous: "lisons", vous: "lisez", ils: "lisent" },
    mourir: { je: "meurs", tu: "meurs", il: "meurt", nous: "mourons", vous: "mourez", ils: "meurent" },
    courir: { je: "cours", tu: "cours", il: "court", nous: "courons", vous: "courez", ils: "courent" },
    naître: { je: "nais", tu: "nais", il: "naît", nous: "naissons", vous: "naissez", ils: "naissent" },
    plaire: { je: "plais", tu: "plais", il: "plaît", nous: "plaisons", vous: "plaisez", ils: "plaisent" },
    servir: { je: "sers", tu: "sers", il: "sert", nous: "servons", vous: "servez", ils: "servent" },
    sentir: { je: "sens", tu: "sens", il: "sent", nous: "sentons", vous: "sentez", ils: "sentent" },
    sortir: { je: "sors", tu: "sors", il: "sort", nous: "sortons", vous: "sortez", ils: "sortent" },
    dormir: { je: "dors", tu: "dors", il: "dort", nous: "dormons", vous: "dormez", ils: "dorment" },
    partir: { je: "pars", tu: "pars", il: "part", nous: "partons", vous: "partez", ils: "partent" },
    revenir: { je: "reviens", tu: "reviens", il: "revient", nous: "revenons", vous: "revenez", ils: "reviennent" },
    devenir: { je: "deviens", tu: "deviens", il: "devient", nous: "devenons", vous: "devenez", ils: "deviennent" },
    permettre: { je: "permets", tu: "permets", il: "permet", nous: "permettons", vous: "permettez", ils: "permettent" },
    produire: { je: "produis", tu: "produis", il: "produit", nous: "produisons", vous: "produisez", ils: "produisent" },
    conduire: { je: "conduis", tu: "conduis", il: "conduit", nous: "conduisons", vous: "conduisez", ils: "conduisent" },
    construire: { je: "construis", tu: "construis", il: "construit", nous: "construisons", vous: "construisez", ils: "construisent" },
    traduire: { je: "traduis", tu: "traduis", il: "traduit", nous: "traduisons", vous: "traduisez", ils: "traduisent" },
    ouvrir: { je: "ouvre", tu: "ouvres", il: "ouvre", nous: "ouvrons", vous: "ouvrez", ils: "ouvrent" },
    offrir: { je: "offre", tu: "offres", il: "offre", nous: "offrons", vous: "offrez", ils: "offrent" },
    atteindre: { je: "atteins", tu: "atteins", il: "atteint", nous: "atteignons", vous: "atteignez", ils: "atteignent" },
    obtenir: { je: "obtiens", tu: "obtiens", il: "obtient", nous: "obtenons", vous: "obtenez", ils: "obtiennent" },
    maintenir: { je: "maintiens", tu: "maintiens", il: "maintient", nous: "maintenons", vous: "maintenez", ils: "maintiennent" },
    contenir: { je: "contiens", tu: "contiens", il: "contient", nous: "contenons", vous: "contenez", ils: "contiennent" },
    retenir: { je: "retiens", tu: "retiens", il: "retient", nous: "retenons", vous: "retenez", ils: "retiennent" },
    agir: { je: "agis", tu: "agis", il: "agit", nous: "agissons", vous: "agissez", ils: "agissent" },
  };

  for (const k of Object.keys(IRREGULAR_PRESENT)) {
    IRREGULAR_PRESENT[k] = fixJe(IRREGULAR_PRESENT[k]);
  }

  /** 1st-group verbs where naive stem + ending is wrong. */
  const PRESENT_OVERRIDES = {
    manger: { je: "mange", tu: "manges", il: "mange", nous: "mangeons", vous: "mangez", ils: "mangent" },
    commencer: { je: "commence", tu: "commences", il: "commence", nous: "commençons", vous: "commencez", ils: "commencent" },
    lancer: { je: "lance", tu: "lances", il: "lance", nous: "lançons", vous: "lancez", ils: "lancent" },
    placer: { je: "place", tu: "places", il: "place", nous: "plaçons", vous: "placez", ils: "placent" },
    prononcer: { je: "prononce", tu: "prononces", il: "prononce", nous: "prononçons", vous: "prononcez", ils: "prononcent" },
    avancer: { je: "avance", tu: "avances", il: "avance", nous: "avançons", vous: "avancez", ils: "avancent" },
    menacer: { je: "menace", tu: "menaces", il: "menace", nous: "menaçons", vous: "menacez", ils: "menacent" },
    remplacer: { je: "remplace", tu: "remplaces", il: "remplace", nous: "remplaçons", vous: "remplacez", ils: "remplacent" },
    effacer: { je: "efface", tu: "effaces", il: "efface", nous: "effaçons", vous: "effacez", ils: "effacent" },
    envoyer: { je: "envoie", tu: "envoies", il: "envoie", nous: "envoyons", vous: "envoyez", ils: "envoient" },
    employer: { je: "emploie", tu: "emploies", il: "emploie", nous: "employons", vous: "employez", ils: "emploient" },
    nettoyer: { je: "nettoie", tu: "nettoies", il: "nettoie", nous: "nettoyons", vous: "nettoyez", ils: "nettoient" },
    payer: { je: "paie", tu: "paies", il: "paie", nous: "payons", vous: "payez", ils: "paient" },
    essayer: { je: "essaie", tu: "essaies", il: "essaie", nous: "essayons", vous: "essayez", ils: "essaient" },
    appeler: { je: "appelle", tu: "appelles", il: "appelle", nous: "appelons", vous: "appelez", ils: "appellent" },
    jeter: { je: "jette", tu: "jettes", il: "jette", nous: "jetons", vous: "jetez", ils: "jettent" },
    rappeler: { je: "rappelle", tu: "rappelles", il: "rappelle", nous: "rappelons", vous: "rappelez", ils: "rappellent" },
    projeter: { je: "projette", tu: "projettes", il: "projette", nous: "projetons", vous: "projetez", ils: "projettent" },
    acheter: { je: "achète", tu: "achètes", il: "achète", nous: "achetons", vous: "achetez", ils: "achètent" },
    geler: { je: "gèle", tu: "gèles", il: "gèle", nous: "gelons", vous: "gelez", ils: "gèlent" },
    peser: { je: "pèse", tu: "pèses", il: "pèse", nous: "pesons", vous: "pesez", ils: "pèsent" },
    enlever: { je: "enlève", tu: "enlèves", il: "enlève", nous: "enlevons", vous: "enlevez", ils: "enlèvent" },
    céder: { je: "cède", tu: "cèdes", il: "cède", nous: "cédons", vous: "cédez", ils: "cèdent" },
    espérer: { je: "espère", tu: "espères", il: "espère", nous: "espérons", vous: "espérez", ils: "espèrent" },
    préférer: { je: "préfère", tu: "préfères", il: "préfère", nous: "préférons", vous: "préférez", ils: "préfèrent" },
    répéter: { je: "répète", tu: "répètes", il: "répète", nous: "répétons", vous: "répétez", ils: "répètent" },
    posséder: { je: "possède", tu: "possèdes", il: "possède", nous: "possédons", vous: "possédez", ils: "possèdent" },
    protéger: { je: "protège", tu: "protèges", il: "protège", nous: "protégeons", vous: "protégez", ils: "protègent" },
    révéler: { je: "révèle", tu: "révèles", il: "révèle", nous: "révélons", vous: "révélez", ils: "révèlent" },
    considérer: { je: "considère", tu: "considères", il: "considère", nous: "considérons", vous: "considérez", ils: "considèrent" },
    créer: { je: "crée", tu: "crées", il: "crée", nous: "créons", vous: "créez", ils: "créent" },
    broyer: { je: "broie", tu: "broies", il: "broie", nous: "broions", vous: "broiez", ils: "broient" },
    pêcher: { je: "pêche", tu: "pêches", il: "pêche", nous: "pêchons", vous: "pêchez", ils: "pêchent" },
  };

  for (const k of Object.keys(PRESENT_OVERRIDES)) {
    PRESENT_OVERRIDES[k] = fixJe(PRESENT_OVERRIDES[k]);
  }

  function regularErPresent(fr) {
    const o = PRESENT_OVERRIDES[fr];
    if (o) return o;
    const stem = fr.slice(0, -2);
    return {
      je: stem + "e",
      tu: stem + "es",
      il: stem + "e",
      nous: stem + "ons",
      vous: stem + "ez",
      ils: stem + "ent",
    };
  }

  function regularRePresent(fr) {
    const stem = fr.slice(0, -2);
    return {
      je: stem + "s",
      tu: stem + "s",
      il: stem,
      nous: stem + "ons",
      vous: stem + "ez",
      ils: stem + "ent",
    };
  }

  function regularIrFinirPresent(fr) {
    const stem = fr.slice(0, -2);
    return {
      je: stem + "is",
      tu: stem + "is",
      il: stem + "it",
      nous: stem + "issons",
      vous: stem + "issez",
      ils: stem + "issent",
    };
  }

  /** Infinitive used for morphology (may differ from `fr` when `fr` is a phrase, e.g. avoir besoin → avoir). */
  function lemma(verb) {
    return verb.conjugateAs || verb.fr;
  }

  function getPresent(verb) {
    if (verb.present && typeof verb.present === "object") return verb.present;
    const fr = lemma(verb);
    if (IRREGULAR_PRESENT[fr]) return IRREGULAR_PRESENT[fr];
    if (PRESENT_OVERRIDES[fr]) return PRESENT_OVERRIDES[fr];
    const g = verb.group;
    if (g === "regular_er") return regularErPresent(fr);
    if (g === "regular_re") return regularRePresent(fr);
    if (g === "regular_ir") return regularIrFinirPresent(fr);
    if (g === "irregular") {
      if (IRREGULAR_PRESENT[fr]) return IRREGULAR_PRESENT[fr];
      throw new Error("Missing irregular present for " + fr + " (lemma)");
    }
    return regularErPresent(fr);
  }

  function expandVerb(verb) {
    return Object.assign({}, verb, { present: getPresent(verb) });
  }

  const ACCENT_BASE = {
    à: "a",
    â: "a",
    ä: "a",
    é: "e",
    è: "e",
    ê: "e",
    ë: "e",
    î: "i",
    ï: "i",
    ô: "o",
    ö: "o",
    û: "u",
    ù: "u",
    ü: "u",
    ç: "c",
    œ: "oe",
    æ: "ae",
  };

  function stripAccents(s) {
    let out = "";
    for (const ch of s) {
      out += ACCENT_BASE[ch] !== undefined ? ACCENT_BASE[ch] : ch;
    }
    return out;
  }

  function normalizeAnswer(s, strict) {
    let t = (s || "").trim().toLowerCase();
    try {
      t = t.normalize("NFC");
    } catch (e) {
      /* ignore */
    }
    t = t.replace(/\s+/g, " ");
    if (!strict) t = stripAccents(t);
    return t;
  }

  function answersMatch(expected, userInput, strict) {
    return normalizeAnswer(expected, strict) === normalizeAnswer(userInput, strict);
  }

  function getExpectedForm(verb, person) {
    const p = getPresent(verb);
    return p[person] || "";
  }

  global.VerbosConjugate = {
    PERSONS,
    lemma,
    getPresent,
    expandVerb,
    normalizeAnswer,
    answersMatch,
    getExpectedForm,
    IRREGULAR_PRESENT,
  };
})(typeof window !== "undefined" ? window : globalThis);
