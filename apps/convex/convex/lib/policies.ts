import { defaultSubmissionPolicy, type SubmissionPolicy } from "@mf100/domain";

/**
 * 版の提出のポリシー（代理提出・提出の条件。制度の承認待ち）。いまはドメインの既定値のまま（代理提出は統括・校了者。利用者決定 2026-12-07）。
 * 変えるときはここだけを変える（Cloudflare は apps/cloudflare/src/policies.ts）。画面は works.get の submissionPolicy で同じ値を受け取る
 */
export const submissionPolicy: SubmissionPolicy = defaultSubmissionPolicy;
