/**
 * 校正完了・校了に添える一言（計画 R1 2026-12-05。「おつかれさまです」「校了します」をコメントのスレッドに書かずに残す）。
 * 平文で、前後の空白を除いて上限の文字数まで。空なら一言なし。上限を超えた分は切る（入力欄も上限で止める）。
 * 例外校了の理由・自動校正の確認メモとは別のもので、それらの代わりにはならない
 */
export const SHORT_NOTE_MAX = 200;

/** 一言を保存する形にする（無ければ undefined）。文字はコードポイントで数え、絵文字などを途中で割らない */
export function normalizeShortNote(note: string | undefined): string | undefined {
  const chars = Array.from(note?.trim() ?? "");
  return chars.length === 0 ? undefined : chars.slice(0, SHORT_NOTE_MAX).join("");
}
