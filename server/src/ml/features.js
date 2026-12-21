// Turns a message into the numbers the model reads. Shared by training and the
// running server, so both see text exactly the same way.
//
// Features: whole words, pairs of neighbouring words, and the 2- to 4-letter
// pieces of every word ("leak" → "<l", "le", "lea", "eak>" …). The pieces are
// what let the model match spellings it never saw ("pankha", "pankhaa") and
// work the same in Telugu, Devanagari, Urdu and English letters. Each feature
// is hashed into one of DIM slots, weighted by TF-IDF, and the vector is scaled
// to length 1.

const DIM = 1 << 15;

/** Lower case, one Unicode form, and only letters, digits and question marks kept. */
function normalize(text) {
  return String(text || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}?\s]/gu, " ")
    .replace(/\?/g, " ? ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 32-bit FNV-1a hash of a string. */
function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Feature slot → how many times it occurs. */
function counts(text) {
  const words = normalize(text).split(" ").filter(Boolean);
  const out = new Map();
  const add = (f) => {
    const i = hash(f) & (DIM - 1);
    out.set(i, (out.get(i) || 0) + 1);
  };
  words.forEach((w, k) => {
    add(`w|${w}`);
    if (k > 0) add(`b|${words[k - 1]} ${w}`);
    const chars = [...`<${w}>`];
    for (let n = 2; n <= 4; n++) {
      for (let s = 0; s + n <= chars.length; s++) add(`c|${chars.slice(s, s + n).join("")}`);
    }
  });
  return out;
}

/** Sparse TF-IDF vector of unit length: { idx: Int32Array, val: Float32Array }. */
function vectorize(text, idf) {
  const c = counts(text);
  const idx = Int32Array.from(c.keys());
  const val = new Float32Array(idx.length);
  let norm = 0;
  idx.forEach((i, k) => {
    const v = (1 + Math.log(c.get(i))) * (idf ? idf[i] : 1);
    val[k] = v;
    norm += v * v;
  });
  norm = Math.sqrt(norm) || 1;
  for (let k = 0; k < val.length; k++) val[k] /= norm;
  return { idx, val };
}

/** Smoothed inverse document frequency of every slot over the training texts. */
function fitIdf(texts) {
  const df = new Float32Array(DIM);
  for (const t of texts) for (const i of counts(t).keys()) df[i] += 1;
  const n = texts.length;
  return df.map((d) => Math.log((1 + n) / (1 + d)) + 1);
}

module.exports = { DIM, normalize, counts, vectorize, fitIdf, hash };
