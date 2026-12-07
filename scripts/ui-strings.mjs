// 画面に出うる日本語の文字列を TypeScript の構文木から拾い、docs/UI_STRINGS.md を作り直す。
// 実行: node scripts/ui-strings.mjs（--check は古いときだけ終了コード 1）。
// typescript が見つからないときは UI_STRINGS_TS_FROM=<node_modules のあるディレクトリ> を付ける。
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "docs/UI_STRINGS.md");
const ts = createRequire(path.join(process.env.UI_STRINGS_TS_FROM ?? root, "/"))("typescript");

const SOURCES = [
  "apps/web/src",
  "packages/application/src",
  "packages/domain/src",
  "apps/convex/convex",
];
const SKIP_DIR = /^(node_modules|_generated|__tests__|e2e|demo|testing|providers)$/;
const SKIP_FILE = /(\.(test|spec)\.|\.d\.ts$|\/(seed|notationSeed|notationSamples|anthropic)\.ts$)/;
const JA = /[ぁ-ゖァ-ヺー㐀-鿿]/;
const LOOKUP = /^(includes|startsWith|endsWith|indexOf|match|test|split|replace|replaceAll)$/;
const HIDDEN = /alias|sample|example|^(teamCsvColumns|teamCsvTemplate|workCsvTemplate)$/i;
const ERROR_KEY = /^(error|message|failureMessage|blocked)$/;
const NOTICE_KEY = /^(title|body|preview)$/;
const ERROR_LIST = /^(problems|errors|warnings)$/;
const ORDER = ["通知", "エラー", "共通の表示名"];

const files = [];
const walk = (d) => {
  for (const e of fs
    .readdirSync(d, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) SKIP_DIR.test(e.name) || walk(p);
    else if (/\.tsx?$/.test(e.name) && !SKIP_FILE.test("/" + path.relative(root, p))) files.push(p);
  }
};
SOURCES.forEach((s) => walk(path.join(root, s)));

const keyName = (n) => (ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : "");
const callee = (c) =>
  ts.isPropertyAccessExpression(c) ? c.name.text : ts.isIdentifier(c) ? c.text : "";
const owner = (c) => (ts.isPropertyAccessExpression(c) ? c.expression.getText() : "");

function hidden(n) {
  let inFn = false;
  for (let c = n, p = n.parent; p && !ts.isSourceFile(p); c = p, p = p.parent) {
    if (!inFn) {
      if (
        ts.isCallExpression(p) &&
        p.arguments[0] === c &&
        (owner(p.expression) === "console" || LOOKUP.test(callee(p.expression)))
      )
        return true;
      if (ts.isNewExpression(p) && p.expression.getText() === "RegExp") return true;
      if (ts.isBinaryExpression(p) && /^[=!]==?$/.test(p.operatorToken.getText())) return true;
      if (ts.isCaseClause(p) && p.expression === c) return true;
      if (ts.isPropertyAccessExpression(p) && p.expression === c && p.name.text === "includes")
        return true;
    }
    if (ts.isLiteralTypeNode(p) || ts.isImportDeclaration(p) || ts.isExportDeclaration(p))
      return true;
    if (ts.isPropertyAssignment(p) && (p.name === c || HIDDEN.test(keyName(p.name)))) return true;
    if (
      (ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p)) &&
      HIDDEN.test(p.name?.getText() ?? "")
    )
      return true;
    if (ts.isFunctionLike(p)) inFn = true;
  }
  return false;
}

const simple = (e) => (/^[\w$.?]{1,24}$/.test(e) ? e : "…");
const jsxText = (t) => {
  const ls = t.split(/\r?\n/);
  return ls
    .map((l, i) => (i ? l.trimStart() : l))
    .map((l, i) => (i < ls.length - 1 ? l.trimEnd() : l))
    .filter(Boolean)
    .join(" ");
};
const render = (n) =>
  ts.isTemplateExpression(n)
    ? n.head.text +
      n.templateSpans.map((s) => `\${${simple(s.expression.getText())}}${s.literal.text}`).join("")
    : n.text;

function jsxChildren(el, add) {
  let buf = "",
    at = null;
  const flush = () => {
    if (at && buf.trim()) add(at, buf);
    buf = "";
    at = null;
  };
  for (const c of el.children) {
    if (ts.isJsxText(c)) {
      const t = jsxText(c.text);
      if (t) {
        buf += t;
        if (JA.test(t)) at ??= c;
      }
    } else if (ts.isJsxExpression(c)) {
      const e = c.expression;
      if (e)
        buf += ts.isStringLiteral(e) && !JA.test(e.text) ? e.text : `\${${simple(e.getText())}}`;
    } else flush();
  }
  flush();
}

function group(rel, n) {
  const web = rel.match(/^apps\/web\/src\/(routes|features|ui|lib|integrations)(?:\/([^/]+))?/);
  if (rel === "apps/web/src/lib/errors.ts") return "エラー";
  if (web)
    return web[1] === "routes"
      ? `画面 ${rel.replace("apps/web/src/", "")}`
      : web[1] === "features"
        ? `features/${web[2]}`
        : `共通 ${web[1]}`;
  let key = "",
    thrown = false;
  for (let p = n.parent; p && !ts.isFunctionLike(p); p = p.parent) {
    if (
      ts.isPropertyAssignment(p) &&
      !key &&
      (NOTICE_KEY.test(keyName(p.name)) || ERROR_KEY.test(keyName(p.name)))
    )
      key = keyName(p.name);
    if (
      ts.isThrowStatement(p) ||
      (ts.isNewExpression(p) && p.expression.getText().endsWith("Error")) ||
      (ts.isCallExpression(p) && ERROR_LIST.test(owner(p.expression)))
    )
      thrown = true;
  }
  if (
    /notification|usecases\/push/.test(rel) ||
    (NOTICE_KEY.test(key) && !rel.startsWith("packages/domain"))
  )
    return "通知";
  return ERROR_KEY.test(key) || thrown || rel.endsWith("/safeRegex.ts") ? "エラー" : "共通の表示名";
}

const rows = new Map();
for (const f of files) {
  const rel = path.relative(root, f);
  const sf = ts.createSourceFile(
    f,
    fs.readFileSync(f, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const add = (n, text) => {
    const g = group(rel, n),
      t = text.replace(/\s+/g, " ").trim();
    const perFile = rows.get(g)?.get(rel) ?? new Map();
    (perFile.get(t) ?? perFile.set(t, new Set()).get(t)).add(
      sf.getLineAndCharacterOfPosition(n.getStart()).line + 1,
    );
    rows.has(g) || rows.set(g, new Map());
    rows.get(g).set(rel, perFile);
  };
  const visit = (n) => {
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) jsxChildren(n, add);
    else if (
      (ts.isStringLiteral(n) ||
        ts.isNoSubstitutionTemplateLiteral(n) ||
        ts.isTemplateExpression(n)) &&
      JA.test(render(n)) &&
      !hidden(n)
    )
      add(n, render(n));
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

const cell = (s) => {
  const f = s.includes("`") ? "``" : "`";
  return f + (/^`|`$/.test(s) ? ` ${s} ` : s).replaceAll("|", "\\|") + f;
};
const rank = (g) =>
  ORDER.includes(g)
    ? 10 + ORDER.indexOf(g)
    : g.startsWith("画面")
      ? 0
      : g.startsWith("features")
        ? 1
        : 2;
let total = 0,
  distinct = 0;
const body = [];
for (const g of [...rows.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))) {
  const lines = [],
    before = total;
  for (const [rel, perFile] of [...rows.get(g)].sort(([a], [b]) => a.localeCompare(b))) {
    for (const [text, ls] of [...perFile].sort((a, b) => Math.min(...a[1]) - Math.min(...b[1]))) {
      lines.push(`| ${cell(text)} | ${rel}:${[...ls].sort((a, b) => a - b).join(",")} |`);
      total += ls.size;
      distinct++;
    }
  }
  body.push(
    `## ${g}`,
    "",
    `${total - before} 件（${lines.length} 行）`,
    "",
    "| 文字列 | 場所 |",
    "| --- | --- |",
    ...lines,
    "",
  );
}

const doc = [
  "# 画面の文字列の一覧",
  "",
  "このファイルは `node scripts/ui-strings.mjs` が作る。手で編集しない。古いかどうかは `node scripts/ui-strings.mjs --check` で確かめる。",
  "",
  `合計 ${total} 件（同じファイルの同じ文字列をまとめて ${distinct} 行）。`,
  "",
  "画面に出うる日本語の文字列だけを拾う。コメント・テスト・デモのシード・ログ・比較や検索に使うだけの文字列は含めない。`${…}` は実行時に値が入る場所。場所の `path:行` が複数あるときは、同じファイルの複数の行に同じ文字列がある。",
  "",
  ...body,
].join("\n");

if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== doc + "\n") {
    console.error("docs/UI_STRINGS.md が古い。node scripts/ui-strings.mjs で作り直す。");
    process.exit(1);
  }
} else fs.writeFileSync(out, doc + "\n");
console.log(`${total} 件 / ${distinct} 行`);
