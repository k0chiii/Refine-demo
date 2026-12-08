import { DomainError } from "../shared/DomainError.ts";

/** 登録済み企画情報（decisions 69–72。Notion 外の MF100 項目） */
export type RegisteredPlanInfo = {
  /** 企画名 */
  name?: string;
  /** 企画番号 */
  number?: string;
  /** 開催場所 */
  venue?: string;
  /** 開催日時（表示用の自由記述。例: 5/24(土) 10:00–17:00） */
  schedule?: string;
};

export const planInfoFields = ["name", "number", "venue", "schedule"] as const;
export type PlanInfoField = (typeof planInfoFields)[number];

export const planInfoFieldLabels: Record<PlanInfoField, string> = {
  name: "企画名",
  number: "企画番号",
  venue: "開催場所",
  schedule: "開催日時",
};

const MAX_LEN = 200;

function invalid(field: string, reason: string, extra: Record<string, unknown> = {}) {
  return new DomainError("work_invalid", { field, reason, ...extra });
}

function trimField(value: string | null | undefined, field: PlanInfoField): string | undefined {
  if (value === undefined) return undefined;
  if (value === null) return undefined;
  const s = value.trim();
  if (s === "") return undefined;
  if (Array.from(s).length > MAX_LEN) throw invalid(field, "too_long", { max: MAX_LEN });
  return s;
}

/** 企画情報の正規化。undefined=触らない、null=消す */
export function normalizeRegisteredPlanInfo(
  input: Partial<Record<PlanInfoField, string | null | undefined>>,
): RegisteredPlanInfo | null | undefined {
  const out: RegisteredPlanInfo = {};
  let any = false;
  for (const k of planInfoFields) {
    if (input[k] === undefined) continue;
    const v = trimField(input[k], k);
    if (v !== undefined) {
      out[k] = v;
      any = true;
    }
  }
  if (
    Object.keys(input).some(
      (k) => planInfoFields.includes(k as PlanInfoField) && input[k as PlanInfoField] === null,
    )
  )
    return any ? out : null;
  return any ? out : undefined;
}
