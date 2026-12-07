import { readFileSync } from "node:fs";

/** .cpuprofile の自己時間（self）と、関数ごとの包含時間（total）の上位を出す。node e2e/perf/profile-top.mjs <file> [件数] */
const [file, n = "20"] = process.argv.slice(2);
const p = JSON.parse(readFileSync(file, "utf8"));
const byId = new Map(p.nodes.map((x) => [x.id, x]));
const parent = new Map();
for (const x of p.nodes) for (const c of x.children ?? []) parent.set(c, x.id);
const self = new Map();
for (let i = 0; i < p.samples.length; i++) {
  const dt = (p.timeDeltas[i + 1] ?? 0) / 1000;
  self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + dt);
}
const key = (x) => {
  const f = x.callFrame;
  return `${f.functionName || "(anon)"} ${f.url.split("/").pop()}:${f.lineNumber + 1}`;
};
const selfBy = new Map();
const totalBy = new Map();
let all = 0;
for (const [id, t] of self) {
  all += t;
  const x = byId.get(id);
  selfBy.set(key(x), (selfBy.get(key(x)) ?? 0) + t);
  const seen = new Set();
  for (let cur = id; cur !== undefined; cur = parent.get(cur)) {
    const k = key(byId.get(cur));
    if (seen.has(k)) continue;
    seen.add(k);
    totalBy.set(k, (totalBy.get(k) ?? 0) + t);
  }
}
const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, Number(n));
console.log(`total ${all.toFixed(1)}ms`);
console.log("-- self");
for (const [k, t] of top(selfBy)) console.log(t.toFixed(1).padStart(7), k);
console.log("-- total");
for (const [k, t] of top(totalBy)) console.log(t.toFixed(1).padStart(7), k);
