import { afterEach, expect, it, vi } from "vite-plus/test";
import { streamPlayback, uploadStream } from "../streamProcessing";
import type { ProcessingJob } from "../processingGateway";
import type { ProcessingEnv } from "../processFileJob";
afterEach(() => vi.unstubAllGlobals());
it("Stream の署名必須設定を確認できるまで原本の bytes を送らない", async () => {
  const uid = "a".repeat(32);
  const get = vi.fn();
  const env = {
    CONVEX_SITE_URL: "https://backend.invalid",
    PROCESSING_SECRET: "x".repeat(32),
    STREAM_ACCOUNT_ID: "b".repeat(32),
    STREAM_API_TOKEN: "test-only",
    ASSETS: { head: async () => ({ size: 5 }), get },
  } as unknown as ProcessingEnv;
  const job = {
    source: "original",
    job: {
      _id: "job",
      streamUid: uid,
      streamUploadUrl: "https://upload.videodelivery.net/private-upload",
    },
  } as unknown as ProcessingJob;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_input: unknown, init?: RequestInit) =>
      init?.method === "POST"
        ? Response.json({ success: true })
        : Response.json({ result: { requireSignedURLs: false } }),
    ),
  );
  await expect(uploadStream(env, job)).rejects.toThrow("stream_privacy_not_confirmed");
  expect(get).not.toHaveBeenCalled();
});

it("再生トークンは 60 秒後に切れるよう要求する", async () => {
  const uid = "a".repeat(32);
  const env = {
    STREAM_ACCOUNT_ID: "b".repeat(32),
    STREAM_API_TOKEN: "test-only",
  } as unknown as ProcessingEnv;
  const requested: number[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_input: unknown, init?: RequestInit) => {
      if (init?.method !== "POST") return new Response("segment");
      requested.push((JSON.parse(String(init.body)) as { exp: number }).exp);
      return Response.json({ result: { token: "signed-token" } });
    }),
  );
  const before = Math.floor(Date.now() / 1000);
  const res = await streamPlayback(env, uid, "job", "seg-1.ts");
  const after = Math.floor(Date.now() / 1000);
  expect(res.status).toBe(200);
  expect(requested).toHaveLength(1);
  expect(requested[0]).toBeGreaterThanOrEqual(before + 60);
  expect(requested[0]).toBeLessThanOrEqual(after + 60);
});
