// Compares a visual refinement with a local pre-edit baseline. It does not change SEO.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import ts from "typescript";

const root = process.cwd();
const target = ".local/design-refinement/seo-baseline.json";
const visualFiles = new Set([
  "artifacts/dazzling-darlings/src/components/hero-study.tsx",
  "artifacts/dazzling-darlings/src/components/product-card.tsx",
  "artifacts/dazzling-darlings/src/pages/home.tsx",
  "artifacts/dazzling-darlings/src/lib/media.ts",
]);
const sha = (x) => crypto.createHash("sha256").update(x).digest("hex");
const list = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
  const p = path.posix.join(dir, f.name);
  return f.isDirectory() ? list(p) : [p];
});
const canonical = (x) => x && typeof x === "object"
  ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])]))
  : x;
const sourcePaths = [
  ...list("artifacts/dazzling-darlings/src"),
  ...list("artifacts/dazzling-darlings/public"),
  ...list("artifacts/api-server/src/routes"),
  ...list("lib/db/src"),
  "artifacts/dazzling-darlings/index.html",
  "artifacts/dazzling-darlings/vite.config.ts",
  "lib/api-spec/openapi.yaml",
  "artifacts/api-server/src/lib/owner-catalogue.ts",
].filter(p => !p.endsWith(".css"));

function signature(file) {
  const source = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const sig = { headings: [], text: [], links: [], alt: [], seoCalls: [], campaignCopy: [] };
  const clean = (n) => n.getText(sf).replace(/\s+/g, " ").trim();
  function heading(n) {
    if (ts.isJsxText(n)) return n.text.replace(/\s+/g, " ").trim();
    if (ts.isJsxExpression(n)) return `{${n.expression ? clean(n.expression) : ""}}`;
    if (ts.isJsxElement(n)) return `<${n.openingElement.tagName.getText(sf)}>${n.children.map(heading).join("|")}</${n.closingElement.tagName.getText(sf)}>`;
    if (ts.isJsxSelfClosingElement(n)) return `<${n.tagName.getText(sf)}/>`;
    return "";
  }
  function visit(n) {
    if (ts.isJsxElement(n) && /^h[1-6]$/.test(n.openingElement.tagName.getText(sf))) sig.headings.push(heading(n));
    if (ts.isJsxText(n) && n.text.trim()) sig.text.push(n.text.replace(/\s+/g, " ").trim());
    if (ts.isJsxAttribute(n)) {
      const name = n.name.getText(sf);
      if (name === "href" || name === "to") sig.links.push(clean(n.initializer));
      if (name === "alt") sig.alt.push(clean(n.initializer));
    }
    if (ts.isCallExpression(n) && n.expression.getText(sf) === "useSeo") sig.seoCalls.push(clean(n));
    if (ts.isVariableDeclaration(n) && ["LINES", "CAMPAIGN"].includes(n.name.getText(sf))) {
      // All existing campaign strings stay exact, including alt and headline text.
      function strings(x) {
        if (ts.isPropertyAssignment(x) && ["alt", "label", "a", "b", "k"].includes(x.name.getText(sf))) sig.campaignCopy.push(clean(x));
        ts.forEachChild(x, strings);
      }
      strings(n);
    }
    ts.forEachChild(n, visit);
  }
  visit(sf);
  return sig;
}

const catalogue = await (await fetch("http://localhost:80/api/catalogue")).json();
if (process.argv.includes("--record")) {
  if (fs.existsSync(target)) throw new Error("Baseline already exists; refusing to replace the pre-edit evidence.");
  const baseline = {
    files: Object.fromEntries(sourcePaths.map(p => [p, visualFiles.has(p) ? { signature: signature(p) } : { hash: sha(fs.readFileSync(p)) }])),
    catalogue: sha(JSON.stringify(canonical(catalogue))),
  };
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(baseline, null, 2));
  console.log(`Recorded ${sourcePaths.length} protected source files and the current catalogue.`);
} else {
  const baseline = JSON.parse(fs.readFileSync(target, "utf8"));
  const errors = [];
  for (const [file, before] of Object.entries(baseline.files)) {
    if (!fs.existsSync(file)) { errors.push(`${file}: removed`); continue; }
    if (before.hash && before.hash !== sha(fs.readFileSync(file))) errors.push(`${file}: protected file changed`);
    if (before.signature) {
      const after = signature(file);
      for (const [key, values] of Object.entries(before.signature)) {
        if (key === "text") {
          // New non-heading carousel controls are allowed, existing text cannot disappear.
          const remaining = [...after[key]];
          for (const value of values) {
            const at = remaining.indexOf(value);
            if (at < 0) errors.push(`${file}: existing text changed: ${value.slice(0, 90)}`);
            else remaining.splice(at, 1);
          }
        } else if (JSON.stringify(values) !== JSON.stringify(after[key])) {
          errors.push(`${file}: ${key} changed`);
        }
      }
    }
  }
  if (baseline.catalogue !== sha(JSON.stringify(canonical(catalogue)))) errors.push("Existing catalogue data changed");
  if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
  else console.log(`PASS: ${Object.keys(baseline.files).length} source files checked; headings, copy, alt expressions, links, SEO calls, technical configuration and catalogue preserved.`);
}
