// Measures the booking assistant on a fixed set of 142 labelled customer messages
// (English, Telugu, Hindi and Urdu, in their own scripts and in English letters),
// and writes the numbers used in the project report.
//
//   npm run ai-eval            uses whatever the server would: Gemini, Claude, or basic mode
//   npm run ai-eval -- basic   forces the free keyword assistant, for comparison
//
// Each message is labelled with the kind of professional it needs (the skill that
// decides who gets the job), the services that would be right, and whether a
// safety warning is due. Results go to scripts/eval/results-<provider>.json.
const fs = require("node:fs");
const path = require("node:path");
const config = require("../src/config");
const { aiAssistant, claudeBackend } = require("../src/lib/assistant");
const { geminiBackend } = require("../src/lib/gemini");
const { skillFor, SKILL_KEYS } = require("../src/lib/skills");
const { scriptOf } = require("../src/lib/script");

const CASES = require("./eval/queries.json");
const SCRIPT_OF_LANG = { en: "latin", "te-latin": "latin", "hi-latin": "latin", te: "telugu", hi: "devanagari", ur: "arabic" };
// Gemini's free tier allows a handful of requests a minute; a pause keeps the run inside it.
const PAUSE_MS = Number(process.env.EVAL_PAUSE_MS ?? 4500);

function pickProvider() {
  if (process.argv[2] === "basic") return { name: "basic", ai: aiAssistant() };
  const provider = config.aiProvider || (config.geminiApiKey ? "gemini" : config.hasAnthropicKey ? "claude" : "basic");
  if (provider === "gemini" && config.geminiApiKey) {
    const backend = geminiBackend({
      apiKey: config.geminiApiKey,
      model: config.geminiModel,
      partsModel: config.geminiPartsModel,
      backupModel: config.geminiBackupModel,
    });
    return { name: `gemini (${config.geminiModel})`, file: "gemini", ai: aiAssistant({ backend }) };
  }
  if (provider === "claude" && config.hasAnthropicKey) {
    const { Anthropic } = require("@anthropic-ai/sdk");
    const backend = claudeBackend({ client: new Anthropic(), model: config.aiModel, partsModel: config.aiPartsModel });
    return { name: `claude (${config.aiModel})`, file: "claude", ai: aiAssistant({ backend }) };
  }
  return { name: "basic", ai: aiAssistant() };
}

const pct = (n, d) => (d ? Math.round((1000 * n) / d) / 10 : null);
const quantile = (xs, q) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null;
};

/** Precision, recall and F1 for each class, and their unweighted mean. */
function perClass(rows, classes) {
  const out = {};
  for (const c of classes) {
    const tp = rows.filter((r) => r.gold === c && r.pred === c).length;
    const fp = rows.filter((r) => r.gold !== c && r.pred === c).length;
    const fn = rows.filter((r) => r.gold === c && r.pred !== c).length;
    const p = tp + fp ? tp / (tp + fp) : 0;
    const r = tp + fn ? tp / (tp + fn) : 0;
    out[c] = { precision: p, recall: r, f1: p + r ? (2 * p * r) / (p + r) : 0, support: tp + fn };
  }
  const present = classes.filter((c) => out[c].support);
  const mean = (k) => present.reduce((s, c) => s + out[c][k], 0) / present.length;
  return { classes: out, macro: { precision: mean("precision"), recall: mean("recall"), f1: mean("f1") } };
}

async function main() {
  const { name, file = "basic", ai } = pickProvider();
  console.log(`Assistant: ${name}. ${CASES.length} messages.\n`);
  const rows = [];
  for (const [i, c] of CASES.entries()) {
    const started = process.hrtime.bigint();
    let r;
    try {
      r = await ai.assist({ text: c.text });
    } catch (err) {
      r = { understood: false, reply: "", error: err.message };
    }
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    const pred = r.understood && r.service ? skillFor({ sub: r.service.slug }) || "other" : "none";
    const row = {
      lang: c.lang,
      text: c.text,
      gold: c.skill,
      pred,
      service: r.service?.slug || null,
      serviceOk: c.services ? Boolean(r.service && c.services.includes(r.service.slug)) : c.skill === "none" ? !r.understood : null,
      safetyWanted: Boolean(c.safety),
      safetyGiven: Boolean(r.safetyTip),
      scriptOk: r.reply ? scriptOf(r.reply) === SCRIPT_OF_LANG[c.lang] : false,
      fellBack: Boolean(r.fellBack),
      ms,
    };
    rows.push(row);
    const ok = row.gold == null || row.gold === row.pred;
    console.log(`${ok ? "✅" : "❌"} [${c.lang}] ${c.text}\n   → ${pred}${row.service ? ` (${row.service})` : ""} · ${ms.toFixed(0)} ms${r.fellBack ? " · fell back to basic" : ""}`);
    if (name !== "basic" && i < CASES.length - 1) await new Promise((res) => setTimeout(res, PAUSE_MS));
  }

  const scored = rows.filter((r) => r.gold != null);
  const classes = [...SKILL_KEYS, "none"];
  const langs = Object.keys(SCRIPT_OF_LANG);
  const summary = {
    assistant: name,
    when: new Date().toISOString(),
    messages: rows.length,
    skillAccuracy: pct(scored.filter((r) => r.gold === r.pred).length, scored.length),
    serviceAccuracy: pct(rows.filter((r) => r.serviceOk === true).length, rows.filter((r) => r.serviceOk != null).length),
    ...(() => {
      const m = perClass(scored, classes);
      return { macro: m.macro, perSkill: m.classes };
    })(),
    safety: {
      recall: pct(rows.filter((r) => r.safetyWanted && r.safetyGiven).length, rows.filter((r) => r.safetyWanted).length),
      falseAlarms: rows.filter((r) => !r.safetyWanted && r.safetyGiven).length,
    },
    replyInCustomersScript: pct(rows.filter((r) => r.scriptOk).length, rows.length),
    fellBack: rows.filter((r) => r.fellBack).length,
    latencyMs: { p50: quantile(rows.map((r) => r.ms), 0.5), p95: quantile(rows.map((r) => r.ms), 0.95) },
    byLanguage: Object.fromEntries(
      langs.map((l) => {
        const s = scored.filter((r) => r.lang === l);
        const all = rows.filter((r) => r.lang === l);
        return [l, { n: s.length, skillAccuracy: pct(s.filter((r) => r.gold === r.pred).length, s.length), scriptOk: pct(all.filter((r) => r.scriptOk).length, all.length) }];
      })
    ),
    confusion: Object.fromEntries(classes.map((g) => [g, Object.fromEntries(classes.concat("other").map((p) => [p, scored.filter((r) => r.gold === g && r.pred === p).length]))])),
    rows,
  };

  const out = path.join(__dirname, "eval", `results-${file}.json`);
  fs.writeFileSync(out, JSON.stringify(summary, null, 2));
  console.log(`\nKind of professional right: ${summary.skillAccuracy}% · exact service right: ${summary.serviceAccuracy}%`);
  console.log(`Macro F1: ${summary.macro.f1.toFixed(3)} · safety warnings given: ${summary.safety.recall}% (${summary.safety.falseAlarms} false alarms)`);
  console.log(`Replied in the customer's own letters: ${summary.replyInCustomersScript}%`);
  console.log(`Time per message: median ${summary.latencyMs.p50.toFixed(0)} ms, 95th percentile ${summary.latencyMs.p95.toFixed(0)} ms`);
  if (summary.fellBack) console.log(`⚠ ${summary.fellBack} answers came from basic mode because the AI failed.`);
  console.log("By language:", Object.entries(summary.byLanguage).map(([l, v]) => `${l} ${v.skillAccuracy}%`).join(" · "));
  console.log(`\nSaved to ${path.relative(process.cwd(), out)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
