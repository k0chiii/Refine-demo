import { defaultSubmissionPolicy, type SubmissionPolicy } from "@mf100/domain";

/**
 * 版の提出のポリシー（代理提出・提出の条件。制度の承認待ち）。apps/convex/convex/lib/policies.ts と同じ値にする。
 * いまはドメインの既定値のまま
 */
export const submissionPolicy: SubmissionPolicy = defaultSubmissionPolicy;
