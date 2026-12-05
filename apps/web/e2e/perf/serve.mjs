import { readdir, readFile, stat } from "node:fs/promises";
import { createSecureServer } from "node:http2";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash, X509Certificate } from "node:crypto";
import { extname, join, normalize } from "node:path";
import { brotliCompressSync } from "node:zlib";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".wasm": "application/wasm",
  ".pdf": "application/pdf",
};
const COMPRESS = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".svg"]);

function cacheControl(path) {
  if (path.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (/^\/(pdfjs|ocr|devices)\//.test(path)) return "public, max-age=2592000";
  if (path.startsWith("/icons/")) return "public, max-age=604800";
  return "no-cache";
}

/**
 * dist を Cloudflare Pages に近い形（brotli・_headers のキャッシュ指定・SPA の index.html）で配り、
 * HTTP/2（Cloudflare と同じ多重化。HTTP/1.1 の 6 本の行列を作らない）で、全リクエストで 1 本の帯域を分け合う（ページと Service Worker の取り合いを再現する。CDP の絞りはターゲットごとで、SW に効かない）
 */
export async function serveThrottled(root, { latencyMs, bytesPerSec, port = 0 }) {
  const memo = new Map();
  let nextFree = 0;
  const sent = { bytes: 0, requests: 0, byPath: new Map() };
  const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
  async function load(path) {
    if (memo.has(path)) return memo.get(path);
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) return null;
    let st = await stat(file).catch(() => null);
    if (st?.isDirectory()) st = null;
    if (!st) {
      if (extname(path)) return null;
      file = join(root, "index.html");
    }
    const raw = await readFile(file);
    const ext = extname(file);
    const body = COMPRESS.has(ext) ? brotliCompressSync(raw) : raw;
    const entry = { body, type: TYPES[ext] ?? "application/octet-stream", br: COMPRESS.has(ext) };
    memo.set(path, entry);
    return entry;
  }
  const certDir = new URL("../out/perf-cert/", import.meta.url);
  if (!existsSync(new URL("cert.pem", certDir))) {
    mkdirSync(certDir, { recursive: true });
    const dir = fileURLToPath(certDir);
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-days",
        "30",
        "-keyout",
        `${dir}key.pem`,
        "-out",
        `${dir}cert.pem`,
        "-subj",
        "/CN=127.0.0.1",
        "-addext",
        "subjectAltName=IP:127.0.0.1",
      ],
      { stdio: "ignore" },
    );
  }
  const server = createSecureServer(
    {
      allowHTTP1: true,
      key: readFileSync(new URL("key.pem", certDir)),
      cert: readFileSync(new URL("cert.pem", certDir)),
    },
    async (req, res) => {
      const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      await sleep(latencyMs);
      const entry = await load(path);
      if (!entry) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {
        "content-type": entry.type,
        "content-length": entry.body.length,
        "cache-control": cacheControl(path === "/" ? "/" : path),
        ...(entry.br ? { "content-encoding": "br" } : {}),
        ...(path === "/sw.js" ? { "service-worker-allowed": "/" } : {}),
      });
      const CHUNK = 8192;
      for (let i = 0; i < entry.body.length; i += CHUNK) {
        const piece = entry.body.subarray(i, i + CHUNK);
        const start = Math.max(Date.now(), nextFree);
        nextFree = start + (piece.length / bytesPerSec) * 1000;
        await sleep(nextFree - Date.now());
        if (!res.write(piece)) await new Promise((r) => res.once("drain", r));
      }
      sent.bytes += entry.body.length;
      sent.requests++;
      sent.byPath.set(path, (sent.byPath.get(path) ?? 0) + 1);
      res.end();
    },
  );
  // 圧縮（brotli 11）は重く、最初の要求のときにやると 1 回目の計測だけ遅れる。先に全部済ませる
  for (const f of await readdir(root, { recursive: true }))
    if (COMPRESS.has(extname(f)) && !/^(ocr|pdfjs|demo-site)\//.test(f)) await load(`/${f}`);
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  // 自己署名の証明書を、Chrome に「正しい証明書」として扱わせる（--ignore-certificate-errors だと HTTP キャッシュが効かない）
  const spki = createHash("sha256")
    .update(
      new X509Certificate(readFileSync(new URL("cert.pem", certDir))).publicKey.export({
        type: "spki",
        format: "der",
      }),
    )
    .digest("base64");
  return {
    url: `https://127.0.0.1:${server.address().port}`,
    sent,
    spki,
    close: () => server.close(),
  };
}
