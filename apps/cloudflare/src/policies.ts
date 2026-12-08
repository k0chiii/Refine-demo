import { defaultSubmissionPolicy, type SubmissionPolicy } from "@mf100/domain";

/**
 * 版の提出のポリシー（代理提出・提出の条件。制度の承認待ち）。apps/convex/convex/lib/policies.ts と同じ値にする。
 * いまはドメインの既定値のまま（代理提出は統括・校了者。利用者決定 2026-12-07）
 */
export const submissionPolicy: SubmissionPolicy = defaultSubmissionPolicy;
