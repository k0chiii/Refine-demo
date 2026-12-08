import { defaultSubmissionPolicy, type SubmissionPolicy } from "@mf100/domain";

/**
 * 版の提出の条件（制度の承認待ち）。いまはドメインの既定値のまま。
 * 変えるときはここだけを変える（Cloudflare は apps/cloudflare/src/policies.ts）。画面は works.get の submissionPolicy で同じ値を受け取る
 */
export const submissionPolicy: SubmissionPolicy = defaultSubmissionPolicy;
