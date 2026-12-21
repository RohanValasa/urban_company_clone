// Measures professional matching on the seeded data (run `npm run seed` first):
// how often a booking anywhere in Greater Hyderabad finds someone, how far the
// chosen professional is, and how the three ways of ordering candidates compare.
//
//   npm run match-eval
//
// Booking points are drawn at random (with a fixed seed, so every run is the same)
// inside 30 km of the city centre, plus the eight Telangana towns. Every point is
// tried for every skill. Results go to scripts/eval/results-matching.json.
const fs = require("node:fs");
const path = require("node:path");
const mongoose = require("mongoose");
const config = require("../src/config");
const { coveringProviders, byRatingThenDistance, pickScore } = require("../src/lib/ranking");
const { SKILL_KEYS } = require("../src/lib/skills");

const CENTRE = { lat: 17.385, lng: 78.4867 };
const POINTS = 400;
const TOWNS = [
  ["Warangal", 17.9689, 79.5941], ["Karimnagar", 18.4386, 79.1288], ["Nizamabad", 18.6725, 78.0941],
  ["Khammam", 17.2473, 80.1514], ["Nalgonda", 17.0575, 79.2684], ["Mahbubnagar", 16.7488, 78.0035],
  ["Siddipet", 18.1018, 78.852], ["Adilabad", 19.6641, 78.532],
];
const ACCEPT = [0.3, 0.5, 0.7, 0.9];
const RUNS = 50;

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = random(42);

/** A point spread evenly over the disc of `km` around the centre. */
function pointWithin(km) {
  const r = km * Math.sqrt(rand());
  const t = 2 * Math.PI * rand();
  return {
    lat: CENTRE.lat + (r * Math.cos(t)) / 111.32,
    lng: CENTRE.lng + (r * Math.sin(t)) / (111.32 * Math.cos((CENTRE.lat * Math.PI) / 180)),
    ring: r <= 12 ? "core (≤12 km)" : r <= 20 ? "middle (12–20 km)" : "outer (20–30 km)",
  };
}

// The first 100 seeded professionals are the original sample; the rest were added to fill gaps.
const seedNumber = (pro) => Number(/Provider@(\d+)/.exec(pro.testPassword || "")?.[1] || 0);

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const quantile = (xs, q) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null;
};
function gini(counts) {
  const xs = [...counts].sort((a, b) => a - b);
  const n = xs.length;
  const total = xs.reduce((s, x) => s + x, 0);
  if (!n || !total) return 0;
  return xs.reduce((s, x, i) => s + (2 * (i + 1) - n - 1) * x, 0) / (n * total);
}

const POLICIES = {
  nearest: (a, b) => a.km - b.km,
  "rating-then-distance": byRatingThenDistance,
  "pick-score": (a, b) => pickScore(b) - pickScore(a),
};

async function main() {
  await mongoose.connect(config.mongoUri);
  const points = [...Array.from({ length: POINTS }, () => pointWithin(30)), ...TOWNS.map(([name, lat, lng]) => ({ lat, lng, ring: "Telangana towns", name }))];

  const queryMs = [];
  const trials = [];
  for (const p of points) {
    for (const skill of SKILL_KEYS) {
      const started = process.hrtime.bigint();
      const covering = await coveringProviders({ skills: [skill], lat: p.lat, lng: p.lng });
      queryMs.push(Number(process.hrtime.bigint() - started) / 1e6);
      trials.push({ ring: p.ring, skill, all: covering, original: covering.filter((x) => seedNumber(x.pro) <= 100) });
    }
  }

  const rings = [...new Set(points.map((p) => p.ring))];
  const coverage = Object.fromEntries(
    rings.map((ring) => {
      const t = trials.filter((x) => x.ring === ring);
      return [
        ring,
        {
          trials: t.length,
          originalCovered: (100 * t.filter((x) => x.original.length).length) / t.length,
          covered: (100 * t.filter((x) => x.all.length).length) / t.length,
          medianCandidates: quantile(t.map((x) => x.all.length), 0.5),
        },
      ];
    })
  );
  const allCovered = (key) => (100 * trials.filter((x) => x[key].length).length) / trials.length;

  // Who would get the first offer under each ordering.
  const served = trials.filter((t) => t.all.length);
  const pros = new Map();
  for (const t of served) for (const x of t.all) pros.set(x.pro.id, x.pro);
  const policies = Object.fromEntries(
    Object.entries(POLICIES).map(([name, order]) => {
      const first = served.map((t) => [...t.all].sort(order)[0]);
      const counts = new Map([...pros.keys()].map((id) => [id, 0]));
      for (const x of first) counts.set(x.pro.id, counts.get(x.pro.id) + 1);
      return [
        name,
        {
          meanKm: mean(first.map((x) => x.km)),
          p90Km: quantile(first.map((x) => x.km), 0.9),
          meanRating: mean(first.map((x) => x.pro.provider.rating)),
          meanJobs: mean(first.map((x) => x.pro.provider.jobsDone)),
          meanExperience: mean(first.map((x) => x.pro.provider.experienceYears)),
          distinctPros: new Set(first.map((x) => x.pro.id)).size,
          gini: gini([...counts.values()]),
        },
      ];
    })
  );

  // Sequential offers in the dispatcher's order: each professional accepts with probability p.
  const dispatch = Object.fromEntries(
    ACCEPT.map((p) => {
      let assigned = 0;
      let offers = [];
      for (let run = 0; run < RUNS; run++) {
        for (const t of served) {
          const order = [...t.all].sort(byRatingThenDistance);
          const k = order.findIndex(() => rand() < p);
          if (k >= 0) {
            assigned++;
            offers.push(k + 1);
          }
        }
      }
      return [p, { assignedPct: (100 * assigned) / (RUNS * served.length), meanOffers: mean(offers), p95Offers: quantile(offers, 0.95) }];
    })
  );

  const summary = {
    when: new Date().toISOString(),
    professionals: { total: pros.size, original: [...pros.values()].filter((p) => seedNumber(p) <= 100).length },
    points: points.length,
    trials: trials.length,
    coverage: { original: allCovered("original"), withGapFilling: allCovered("all"), byRing: coverage },
    policies,
    dispatch,
    queryMs: { p50: quantile(queryMs, 0.5), p95: quantile(queryMs, 0.95) },
  };
  const out = path.join(__dirname, "eval", "results-matching.json");
  fs.writeFileSync(out, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify({ ...summary }, null, 2));
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
