import { DomainError } from "@mf100/domain";
import { ConvexError } from "convex/values";
import { describe, expect, it } from "vite-plus/test";
import { describeError, genericErrorMessage, messageForCode } from "./errors";

describe("describeError（UI_M3E §35 W-02）", () => {
  it("英語のメッセージ（ライブラリ・ネットワーク）はそのまま見せない", () => {
    const message = describeError(new TypeError("Failed to fetch")).message;
    expect(message).not.toBe("");
    expect(message).not.toContain("Failed to fetch");
  });

  it("画面で投げた日本語のメッセージはそのまま出す", () => {
    const thrown = "まだ確認できていないファイルがあります";
    expect(describeError(new Error(thrown)).message).toBe(thrown);
  });

  it("知らないコードは、問い合わせの手がかりとしてコードを添える", () => {
    expect(describeError(new ConvexError({ code: "something_new" })).message).toContain(
      "something_new",
    );
  });

  it("グラフィック制作物の提出で起こる失敗は、決まった案内を出す（コードを見せるだけにしない）", () => {
    for (const code of ["revision_no_reviewable_file", "upload_file_too_large"])
      expect(describeError(new ConvexError({ code })).message).not.toContain(code);
    expect(messageForCode("upload_file_too_large")).not.toBe(
      genericErrorMessage("upload_file_too_large"),
    );
  });

  it("画面側で domain の規則に当たったとき（DomainError）も、サーバーと同じ案内を出す", () => {
    const fromDomain = describeError(new DomainError("revision_no_reviewable_file"));
    expect(fromDomain.code).toBe("revision_no_reviewable_file");
    expect(fromDomain.message).toBe(
      describeError(new ConvexError({ code: "revision_no_reviewable_file" })).message,
    );
    expect(fromDomain.message).not.toBe(genericErrorMessage("revision_no_reviewable_file"));
  });

  it("Slack のワークスペースの登録の失敗は、決まった案内を出し、名前と team_id のどちらが悪いかで分ける", () => {
    const message = (code: string, details: Record<string, string>) =>
      describeError(new ConvexError({ code, details })).message;
    const name = message("slack_workspace_invalid", { field: "name" });
    const teamId = message("slack_workspace_invalid", { field: "teamId" });
    const duplicate = message("slack_workspace_duplicate", { teamId: "T0123ABCD" });
    for (const m of [name, teamId, duplicate]) expect(m).not.toContain("slack_workspace");
    expect(name).not.toBe(teamId);
  });

  it("自動校正の再試行の上限は、権限の不足と分けて上限の回数を出す", () => {
    const forbidden = describeError(new ConvexError({ code: "forbidden" })).message;
    const exhausted = describeError(
      new ConvexError({ code: "proofread_retry_exhausted", details: { attempts: 5, max: 4 } }),
    ).message;
    expect(exhausted).not.toBe(forbidden);
    expect(exhausted).toContain("4");
  });

  it("通知の設定の失敗のうち Slack のメールアドレスの形の誤りは、ほかの欄と分ける", () => {
    const message = (details: Record<string, string>) =>
      describeError(new ConvexError({ code: "notification_prefs_invalid", details })).message;
    expect(message({ field: "slackEmail" })).not.toBe(message({ field: "channels" }));
    expect(message({ field: "slackEmail" })).not.toContain("notification_prefs");
  });

  it("状態の変更の失敗は、今の状態と行き先で案内を分け、内部の値は見せない", () => {
    const lifecycle = (from: string, to: string) =>
      describeError(
        new ConvexError({ code: "work_invalid_lifecycle_transition", details: { from, to } }),
      ).message;
    expect(lifecycle("cancelled", "active")).not.toBe(lifecycle("on_hold", "active"));
    expect(lifecycle("cancelled", "active")).not.toBe(lifecycle("cancelled", "finalized"));
    for (const m of [lifecycle("cancelled", "active"), lifecycle("finalized", "cancelled")]) {
      expect(m).not.toMatch(/cancelled|active|finalized/);
      expect(m).not.toBe(genericErrorMessage("work_invalid_lifecycle_transition"));
    }
    const resolution = (from: string, to: string) =>
      describeError(
        new ConvexError({ code: "comment_invalid_resolution_transition", details: { from, to } }),
      ).message;
    expect(resolution("resolved", "edited")).not.toMatch(/resolved|edited/);
    expect(resolution("resolved", "edited")).not.toBe(resolution("open", "edited"));
  });

  it("ルールの誤りはどの欄かを出す", () => {
    const reason = "統一表記が空です";
    expect(
      describeError(
        new ConvexError({ code: "notation_rule_invalid", details: { errors: [reason] } }),
      ).message,
    ).toContain(reason);
  });

  it("制作物の内容の誤りは欄と理由で案内を分ける（一括登録では何件目かも）", () => {
    const err = (code: string, details: unknown) =>
      describeError(new ConvexError({ code, details: details as never })).message;
    const titleRequired = err("work_invalid", { field: "title", reason: "required" });
    const creatorsRequired = err("work_invalid", { field: "creatorIds", reason: "required" });
    const unknownApprover = err("work_invalid", { field: "approverIds", reason: "unknown_user" });
    expect(new Set([titleRequired, creatorsRequired, unknownApprover]).size).toBe(3);
    for (const m of [titleRequired, creatorsRequired, unknownApprover])
      expect(m).not.toBe(genericErrorMessage("work_invalid"));
    // 制作者を校了者にした誤りは、汎用の案内ではなく欄に即した案内になる
    expect(err("work_invalid", { field: "approverIds", reason: "creator_is_approver" })).not.toBe(
      err("work_invalid", { field: "approverIds", reason: "no_such_reason" }),
    );
    expect(err("work_invalid", { field: "title", reason: "too_long", max: 200 })).toContain("200");
    const row = err("work_import_invalid", {
      reason: "row_invalid",
      index: 2,
      cause: "work_invalid",
      field: "creatorIds",
      causeReason: "required",
    });
    // 何件目かは 1 から数える。行の理由は単独の誤りと同じ案内を含む
    expect(row).toContain("3");
    expect(row).toContain(creatorsRequired);
  });
});
