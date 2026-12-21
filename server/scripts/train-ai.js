// Trains Servify's own assistant model from the phrase banks in training/ and
// saves it to src/ml/servify-model.json. No outside service is used.
//
//   npm run train-ai
//
// Steps: generate the examples, drop near-copies of the evaluation messages,
// hold out 10% for validation, fit TF-IDF on the rest, then train three heads
// (what the customer wants, their language and script, any hazard).
const fs = require("node:fs");
const path = require("node:path");
const { generate, auditLeakage } = require("../training/generate");
const { fitIdf, vectorize } = require("../src/ml/features");
const { trainHead, pack, fromParts, random } = require("../src/ml/model");

const OUT = path.join(__dirname, "../src/ml/servify-model.json");
const REPORT = path.join(__dirname, "../training/report.json");
const tests = [...require("./eval/queries.json"), ...require("./eval/support-queries.json")].map((x) => x.text);

const started = Date.now();
const all = generate();
const { kept, dropped } = auditLeakage(all, tests, 0.6);
console.log(`${all.length} examples generated; ${dropped.length} removed as near-copies of test messages; ${kept.length} kept.`);

// Stratified 90/10 split by intent.
const rand = random(11);
const byIntent = new Map();
for (const e of kept) byIntent.set(e.intent, [...(byIntent.get(e.intent) || []), e]);
const train = [];
const val = [];
for (const list of byIntent.values()) {
  const shuffled = [...list].sort(() => rand() - 0.5);
  const cut = Math.max(1, Math.round(shuffled.length * 0.1));
  val.push(...shuffled.slice(0, cut));
  train.push(...shuffled.slice(cut));
}

const idf = fitIdf(train.map((e) => e.text));
const xs = train.map((e) => vectorize(e.text, idf));
const HEADS = {
  intent: (e) => e.intent,
  lang: (e) => e.lang,
  hazard: (e) => e.hazard,
};
const heads = {};
for (const [name, label] of Object.entries(HEADS)) {
  const classes = [...new Set(train.map(label))].sort();
  let rows = train.map((e, i) => ({ x: xs[i], y: classes.indexOf(label(e)) }));
  // Hazards are rare: show each hazard example five times so the head learns them.
  if (name === "hazard") rows = rows.flatMap((r) => (classes[r.y] === "none" ? [r] : [r, r, r, r, r]));
  const t = Date.now();
  heads[name] = trainHead({ xs: rows.map((r) => r.x), ys: rows.map((r) => r.y), classes, epochs: 12 });
  const last = heads[name].losses.at(-1);
  console.log(`  ${name}: ${classes.length} classes, loss ${heads[name].losses[0].toFixed(3)} → ${last.toFixed(3)} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
}

const model = fromParts({ idf, heads });
const valScores = Object.fromEntries(
  Object.entries(HEADS).map(([name, label]) => {
    const right = val.filter((e) => model.predict(e.text)[name][0].label === label(e)).length;
    return [name, Math.round((1000 * right) / val.length) / 10];
  })
);
console.log(`Validation accuracy (${val.length} held-out generated examples):`, valScores);

const info = {
  trainedAt: new Date().toISOString(),
  examples: { generated: all.length, removedAsNearTestCopies: dropped.length, train: train.length, validation: val.length },
  validationAccuracy: valScores,
  losses: Object.fromEntries(Object.entries(heads).map(([k, h]) => [k, h.losses.map((l) => Math.round(l * 1e4) / 1e4)])),
  classes: Object.fromEntries(Object.entries(heads).map(([k, h]) => [k, h.classes])),
};
fs.writeFileSync(OUT, JSON.stringify(pack({ idf, heads, info })));
fs.writeFileSync(
  REPORT,
  JSON.stringify(
    {
      ...info,
      perIntent: Object.fromEntries([...byIntent].map(([k, v]) => [k, v.length])),
      perLanguage: kept.reduce((m, e) => ({ ...m, [e.lang]: (m[e.lang] || 0) + 1 }), {}),
      removed: dropped.map((d) => ({ text: d.text, similarTo: d.similarTo })),
    },
    null,
    1
  )
);
console.log(`Saved ${path.relative(process.cwd(), OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB) in ${((Date.now() - started) / 1000).toFixed(0)}s.`);
