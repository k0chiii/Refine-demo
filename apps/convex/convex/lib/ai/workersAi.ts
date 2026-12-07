import { type AiCandidate, type CommentNature, commentNatures } from "@mf100/domain";
import type { AiProofreadInput, AiProofreadProvider } from "./provider";

/** Binding-backed Worker endpoint; the Worker never gets an application JWT. */
export class WorkersAiProofreader implements AiProofreadProvider {
  readonly name = "Workers AI";
  constructor(readonly model: string) {}
  async proofread(input: AiProofreadInput): Promise<AiCandidate[]> {
    const endpoint = process.env.WORKERS_AI_URL;
    const secret = process.env.WORKERS_AI_SECRET;
    if (!endpoint || !secret || secret.length < 32) throw new Error("workers_ai_not_configured");
    const url = new URL(endpoint);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/internal/ai/proofread"
    )
      throw new Error("invalid_workers_ai_url");
    const response = await fetch(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(120_000),
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, model: this.model }),
    });
    if (!response.ok) throw new Error(`workers_ai_${response.status}`);
    const result = (await response.json()) as { candidates: AiCandidate[] };
    return result.candidates;
  }
}

/**
 * コメントの性質を Workers AI に判定させる（apps/api の /internal/ai/classify）。送るのは本文だけ（名前・制作物名・ファイルは送らない）。
 * 送り先の設定が無い・応答が不正・失敗のときは null（呼び出し側はスレッドを変えない。再試行しない）。
 */
export async function classifyCommentNature(
  text: string,
): Promise<{ nature: CommentNature; confidence: number } | null> {
  const endpoint = process.env.WORKERS_AI_URL;
  const secret = process.env.WORKERS_AI_SECRET;
  if (!endpoint || !secret || secret.length < 32) return null;
  const url = new URL(endpoint);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/internal/ai/proofread"
  )
    return null;
  url.pathname = "/internal/ai/classify";
  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) return null;
  const r = (await response.json()) as { nature?: unknown; confidence?: unknown };
  if (
    !commentNatures.includes(r.nature as CommentNature) ||
    typeof r.confidence !== "number" ||
    !(r.confidence >= 0 && r.confidence <= 1)
  )
    return null;
  return { nature: r.nature as CommentNature, confidence: r.confidence };
}
