// Multinomial logistic regression (softmax) on sparse TF-IDF vectors, written
// out by hand so the model trains and runs inside Node with nothing to install
// and no outside service.
//
//   p(class c | x) = exp(w_c · x + b_c) / Σ_k exp(w_k · x + b_k)
//
// Trained by AdaGrad stochastic gradient descent on the cross-entropy loss with
// L2 regularisation. One model file holds several "heads" that share the same
// features: what the customer wants, which language/script they wrote in, and
// whether there is a hazard.
const { DIM, vectorize } = require("./features");

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softmax(scores) {
  const max = Math.max(...scores);
  const e = scores.map((s) => Math.exp(s - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

/** Scores of every class for a sparse vector, from a dense weight matrix. */
function scoresOf(head, x) {
  const { W, b, classes } = head;
  const out = new Array(classes.length);
  for (let c = 0; c < classes.length; c++) {
    let s = b[c];
    const row = c * DIM;
    for (let k = 0; k < x.idx.length; k++) s += W[row + x.idx[k]] * x.val[k];
    out[c] = s;
  }
  return out;
}

/**
 * Fits one head. `xs` are sparse vectors, `ys` class indexes.
 * Returns { classes, W (Float32Array classes×DIM), b, loss per epoch }.
 */
function trainHead({ xs, ys, classes, epochs = 12, lr = 0.4, l2 = 1e-5, seed = 7 }) {
  const C = classes.length;
  const W = new Float32Array(C * DIM);
  const G = new Float32Array(C * DIM);
  const b = new Float32Array(C);
  const Gb = new Float32Array(C);
  const rand = random(seed);
  const order = xs.map((_, i) => i);
  const losses = [];
  for (let epoch = 0; epoch < epochs; epoch++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    let loss = 0;
    for (const n of order) {
      const x = xs[n];
      const p = softmax(scoresOf({ W, b, classes }, x));
      loss -= Math.log(Math.max(p[ys[n]], 1e-12));
      for (let c = 0; c < C; c++) {
        const g = p[c] - (c === ys[n] ? 1 : 0);
        if (Math.abs(g) < 1e-6) continue;
        const row = c * DIM;
        for (let k = 0; k < x.idx.length; k++) {
          const at = row + x.idx[k];
          const grad = g * x.val[k] + l2 * W[at];
          G[at] += grad * grad;
          W[at] -= (lr * grad) / (Math.sqrt(G[at]) + 1e-8);
        }
        Gb[c] += g * g;
        b[c] -= (lr * g) / (Math.sqrt(Gb[c]) + 1e-8);
      }
    }
    losses.push(loss / order.length);
  }
  return { classes, W, b, losses };
}

// ---------------------------------------------------------------- saving

/** Weights as 8-bit integers with one scale per class: a quarter of the size, same answers in practice. */
function packHead({ classes, W, b }) {
  const C = classes.length;
  const q = new Int8Array(C * DIM);
  const scale = new Array(C);
  for (let c = 0; c < C; c++) {
    let max = 0;
    for (let i = c * DIM; i < (c + 1) * DIM; i++) max = Math.max(max, Math.abs(W[i]));
    scale[c] = max / 127 || 1;
    for (let i = c * DIM; i < (c + 1) * DIM; i++) q[i] = Math.round(W[i] / scale[c]);
  }
  return { classes, scale, b: Array.from(b), W: Buffer.from(q.buffer).toString("base64") };
}

function unpackHead({ classes, scale, b, W }) {
  const q = new Int8Array(Buffer.from(W, "base64").buffer.slice(0));
  const out = new Float32Array(q.length);
  for (let c = 0; c < classes.length; c++) {
    for (let i = c * DIM; i < (c + 1) * DIM; i++) out[i] = q[i] * scale[c];
  }
  return { classes, W: out, b: Float32Array.from(b) };
}

function pack({ idf, heads, info }) {
  return {
    format: "servify-softmax-v1",
    dim: DIM,
    info,
    idf: Buffer.from(Float32Array.from(idf).buffer).toString("base64"),
    heads: Object.fromEntries(Object.entries(heads).map(([k, h]) => [k, packHead(h)])),
  };
}

/** A loaded model: `predict(text)` gives each head's classes with probabilities, best first. */
function load(packed) {
  if (packed.format !== "servify-softmax-v1" || packed.dim !== DIM) throw new Error("Unknown model file format.");
  const idf = new Float32Array(Buffer.from(packed.idf, "base64").buffer.slice(0));
  const heads = Object.fromEntries(Object.entries(packed.heads).map(([k, h]) => [k, unpackHead(h)]));
  return fromParts({ idf, heads, info: packed.info });
}

function fromParts({ idf, heads, info }) {
  return {
    info,
    heads: Object.keys(heads),
    predict(text) {
      const x = vectorize(text, idf);
      return Object.fromEntries(
        Object.entries(heads).map(([k, h]) => {
          const p = softmax(scoresOf(h, x));
          const ranked = h.classes.map((label, i) => ({ label, p: p[i] })).sort((a, b) => b.p - a.p);
          return [k, ranked];
        })
      );
    },
  };
}

module.exports = { trainHead, pack, load, fromParts, softmax, random };
