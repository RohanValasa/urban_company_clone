// Builds the training set from the phrase banks: every service and support
// intent, in six ways of writing, with the variety real customers add
// (greetings, "please", when they want someone, typos and spelling variants in
// English letters). Then removes anything too close to the evaluation sets.
const SERVICES = require("./services");
const SUPPORT = require("./support");
const { random } = require("../src/ml/model");

const LANGS = { en: "en", te: "te", tl: "te-latin", hi: "hi", hl: "hi-latin", ur: "ur" };

const ROOMS = {
  en: ["bathroom", "kitchen", "bedroom", "hall", "living room", "balcony", "washroom", "kids room"],
  te: ["బాత్రూమ్ లో", "వంటగదిలో", "కిచెన్ లో", "బెడ్ రూమ్ లో", "హాల్ లో"],
  tl: ["bathroom lo", "kitchen lo", "bedroom lo", "hall lo", "vantagadi lo", "balcony lo"],
  hi: ["बाथरूम का", "रसोई का", "किचन का", "बेडरूम का", "हॉल का"],
  hl: ["bathroom ka", "kitchen ka", "rasoi ka", "bedroom ka", "hall ka"],
  ur: ["باتھ روم کا", "کچن کا", "بیڈروم کا", "ہال کا"],
};
const MY = { en: ["my", "our", "the", ""], te: ["మా", "నా", ""], tl: ["maa", "naa", ""], hi: ["मेरा", "हमारा", ""], hl: ["mera", "hamara", "ghar ka", ""], ur: ["میرا", "ہمارا", ""] };
const NEED = { en: "need a", te: "కావాలి", tl: "kavali", hi: "चाहिए", hl: "chahiye", ur: "چاہیے" };
const OPEN = {
  en: ["", "", "", "hi, ", "hello, ", "please help, ", "urgent: ", "hey ", "sir, "],
  te: ["", "", "", "అండి, ", "హలో, ", "సార్, "],
  tl: ["", "", "", "andi ", "hello ", "anna ", "sir "],
  hi: ["", "", "", "जी, ", "हैलो, ", "भैया, "],
  hl: ["", "", "", "bhaiya ", "hello ", "ji ", "sir "],
  ur: ["", "", "", "جی، ", "ہیلو، ", "بھائی، "],
};
const CLOSE = {
  en: ["", "", "", " please", " asap", " tomorrow morning", " today evening", " this sunday", ", can someone come today?", ", need someone urgently", " pls", " at 5 pm"],
  te: ["", "", "", " రేపు ఉదయం", " ఈరోజు సాయంత్రం", " త్వరగా పంపండి", " ఎవరినైనా పంపండి", " దయచేసి"],
  tl: ["", "", "", " repu morning", " eeroju evening", " twaraga pampandi", " evarinaina pampandi", " pls", " ventane"],
  hi: ["", "", "", " कल सुबह", " आज शाम", " जल्दी भेजिए", " किसी को भेजिए", " प्लीज़"],
  hl: ["", "", "", " kal subah", " aaj shaam", " jaldi bhejo", " kisi ko bhejo", " plz", " abhi"],
  ur: ["", "", "", " کل صبح", " آج شام", " جلدی بھیجیں", " کسی کو بھیجیں"],
};
const ASK_CLOSE = { en: ["", "", "?", " please", " pls"], te: ["", "?"], tl: ["", "?", " andi"], hi: ["", "?", " जी"], hl: ["", "?", " ji", " bhai"], ur: ["", "؟"] };
// Rooms make sense for these; cleaning and pest jobs already name the place.
const ROOMY = new Set(["plumber", "electrician", "carpenter", "ac", "geyser", "chimney"]);

/** Typing habits in English letters: dropped or doubled vowels, missing h's, typos, CAPS. */
function noisy(text, rand) {
  let s = text;
  const swap = (re, to, p) => (rand() < p ? s.replace(re, to) : s);
  s = swap(/aa/g, "a", 0.25);
  s = swap(/ee/g, "i", 0.2);
  s = swap(/oo/g, "u", 0.2);
  s = swap(/([^aeiou ])a\b/g, "$1aa", 0.1);
  s = swap(/th/g, "t", 0.15);
  s = swap(/dh/g, "d", 0.15);
  s = swap(/kh/g, "k", 0.1);
  s = swap(/\bplease\b/g, "plz", 0.3);
  if (rand() < 0.15) {
    const at = 1 + Math.floor(rand() * (s.length - 2));
    s = s.slice(0, at) + s.slice(at + 1);
  }
  if (rand() < 0.08) {
    const at = 1 + Math.floor(rand() * (s.length - 3));
    s = s.slice(0, at) + s[at + 1] + s[at] + s.slice(at + 2);
  }
  if (rand() < 0.1) s = s.toUpperCase();
  else if (rand() < 0.3) s = s[0].toUpperCase() + s.slice(1);
  return s;
}

const hazardOf = (p) => (p.startsWith("!e") ? "electric" : p.startsWith("!w") ? "water" : "none");
const plain = (p) => p.replace(/^!(e|w)/, "");

/** Every sentence a service's bank can make in one language, as [text, hazard]. */
function serviceSentences(slug, svc, lang, rand) {
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const out = [];
  const things = svc.things?.[lang] || [];
  const problems = [...(svc.problems?.[lang] || []), ...(svc.generic?.[lang] || [])];
  const who = svc.who?.[lang] || [];
  for (const thing of things) {
    for (const problem of problems) {
      const hz = hazardOf(problem);
      const pr = plain(problem);
      const my = pick(MY[lang]);
      const room = ROOMY.has(slug) && rand() < 0.5 ? pick(ROOMS[lang]) : "";
      // "my kitchen tap" in English; in the other languages the room already says whose.
      const lead = lang === "en" ? [my, room].filter(Boolean).join(" ") : room || my;
      out.push([`${lead ? `${lead} ` : ""}${thing} ${pr}`, hz]);
      if (who.length && rand() < 0.35) {
        const w = pick(who);
        out.push([lang === "en" ? `${thing} ${pr}, ${NEED.en} ${w}` : `${thing} ${pr}, ${w} ${NEED[lang]}`, hz]);
      }
    }
  }
  for (const w of who) out.push([lang === "en" ? `${NEED.en} ${w}` : `${w} ${NEED[lang]}`, "none"]);
  for (const s of svc.say?.[lang] || []) out.push([plain(s), hazardOf(s)]);
  return out;
}

/**
 * The training examples: { text, intent, lang, hazard }. `perService` and
 * `perIntent` are how many to draw per label and language.
 */
function generate({ seed = 2026, perService = 34, perIntent = 22 } = {}) {
  const rand = random(seed);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const examples = [];
  const seen = new Set();
  const push = (text, intent, lang, hazard) => {
    const t = text.replace(/\s+/g, " ").trim();
    const key = `${intent}|${t.toLowerCase()}`;
    if (!t || seen.has(key)) return false;
    seen.add(key);
    examples.push({ text: t, intent, lang: LANGS[lang], hazard });
    return true;
  };
  const dress = (text, lang, ask) => {
    let s = (ask ? "" : pick(OPEN[lang])) + text + pick(ask ? ASK_CLOSE[lang] : CLOSE[lang]);
    if (["en", "tl", "hl"].includes(lang) && rand() < 0.55) s = noisy(s, rand);
    return s;
  };

  for (const [slug, svc] of Object.entries(SERVICES)) {
    for (const lang of Object.keys(LANGS)) {
      const base = serviceSentences(slug, svc, lang, rand);
      if (!base.length) continue;
      // Each base sentence once as written, then dressed-up variants until the quota is met.
      let made = 0;
      for (const [s, hz] of base) if (made < perService && push(s, slug, lang, hz)) made++;
      for (let tries = 0; made < perService && tries < perService * 20; tries++) {
        const [s, hz] = pick(base);
        if (push(dress(s, lang, false), slug, lang, hz)) made++;
      }
    }
  }
  for (const [intent, bank] of Object.entries(SUPPORT)) {
    for (const lang of Object.keys(LANGS)) {
      const base = bank[lang] || [];
      let made = 0;
      for (const s of base) if (push(s, intent, lang, intent === "emergency_gas" ? "gas" : "none")) made++;
      for (let tries = 0; made < perIntent && tries < perIntent * 20; tries++) {
        const s = dress(pick(base), lang, intent !== "emergency_gas");
        if (push(s, intent, lang, intent === "emergency_gas" ? "gas" : "none")) made++;
      }
    }
  }
  return examples;
}

// ---------------------------------------------------------------- leakage audit

const trigrams = (s) => {
  const t = ` ${s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()} `;
  const set = new Set();
  const chars = [...t];
  for (let i = 0; i + 3 <= chars.length; i++) set.add(chars.slice(i, i + 3).join(""));
  return set;
};
const jaccard = (a, b) => {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter || 1);
};

/**
 * Drops training examples that are copies or near-copies of an evaluation
 * message (character-trigram Jaccard similarity at or above `threshold`), so
 * the test numbers measure generalisation rather than memory.
 */
function auditLeakage(examples, testTexts, threshold = 0.6) {
  const tests = testTexts.map(trigrams);
  const kept = [];
  const dropped = [];
  for (const e of examples) {
    const g = trigrams(e.text);
    const close = tests.findIndex((t) => jaccard(g, t) >= threshold);
    (close >= 0 ? dropped : kept).push(close >= 0 ? { ...e, similarTo: testTexts[close] } : e);
  }
  return { kept, dropped };
}

module.exports = { generate, auditLeakage, LANGS, jaccard, trigrams };
