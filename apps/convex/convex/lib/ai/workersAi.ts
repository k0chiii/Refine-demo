import { type AiCandidate, type CommentNature, natureFromAiAnswer } from "@mf100/domain";
import type { AiProofreadInput, AiProofreadProvider } from "./provider";

/** 代理の URL（WORKERS_AI_URL は https の素の /internal/ai/proofread だけを通す。秘密を付けて送るので、他の宛先に向けさせない） */
function workersAiUrl(pathname: "/internal/ai/proofread" | "/internal/ai/nature") {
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
  url.pathname = pathname;
  return { url, secret };
}

/** Binding-backed Worker endpoint; the Worker never gets an application JWT. */
export class WorkersAiProofreader implements AiProofreadProvider {
  readonly name = "Workers AI";
  constructor(
    readonly model: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}
  async proofread(input: AiProofreadInput): Promise<AiCandidate[]> {
    const { url, secret } = workersAiUrl("/internal/ai/proofread");
    const response = await this.fetcher(url, {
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
  async classifyNature(text: string): Promise<CommentNature | null> {
    const { url, secret } = workersAiUrl("/internal/ai/nature");
    const response = await this.fetcher(url, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model: this.model }),
    });
    if (!response.ok) throw new Error(`workers_ai_${response.status}`);
    return natureFromAiAnswer(await response.json());
  }
}
