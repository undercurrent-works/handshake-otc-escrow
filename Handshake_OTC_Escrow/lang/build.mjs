// common.txt + strings.txt -> es.json, pt.json, zh.json. Run: node lang/build.mjs
import fs from "node:fs";
const dir = new URL(".", import.meta.url).pathname, LANGS = ["es", "pt", "zh"], out = LANGS.map(() => ({})), bad = [];
for (const f of ["common.txt", "strings.txt"]) {
  const own = new Set();
  fs.readFileSync(dir + f, "utf8").split("\n").forEach((l, i) => {
    if (!l.trim() || l.startsWith("#")) return;
    const c = l.split(" | ").map((x) => x.trim()), marks = (s) => (s.match(/\{[a-z]\}/g) || []).sort().join();
    if (c.length !== 4 || c.some((x) => !x)) return bad.push(`${f} ${i + 1}: ${c.length} columns: ${l.slice(0, 60)}`);
    if (c.slice(1).some((x) => marks(x) !== marks(c[0]))) bad.push(`${f} ${i + 1}: the {marks} differ: ${l.slice(0, 60)}`);
    if (own.has(c[0])) bad.push(`${f} ${i + 1}: twice: ${c[0]}`);
    own.add(c[0]); LANGS.forEach((_, k) => { out[k][c[0]] = c[k + 1]; });
  });
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
LANGS.forEach((g, k) => fs.writeFileSync(dir + g + ".json", JSON.stringify(out[k]) + "\n"));
console.log(Object.keys(out[0]).length + " phrases in " + LANGS.join(", "));
