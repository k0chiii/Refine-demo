import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { createCast, createHarness, createUser } from "../test/harness";

/**
 * 派生処理を画面に出すか（processing.status の enabled）の現状を固定する。
 * サーバーの設定（有効か・非公開でも許すか）× 職責・ACL × 制作物の状態 × 機密区分。
 */
describe("Convex 統合: 派生処理を出すかの表", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("設定 × 職責・ACL × 制作物の状態 × 機密区分", async () => {
    vi.stubEnv("PROCESSING_CAPABILITIES", "image");
    const t = createHarness();
    const cast = await createCast(t);
    const editAcl = await createUser(t, "edit-acl");
    const workId = (await cast.manager.as.mutation(api.works.create, {
      title: "派生処理の表",
      purpose: "",
      category: "印刷物",
      mediaType: "image",
      year: 100,
      creatorIds: [cast.creator.id],
      approverId: cast.approver.id,
    })) as Id<"works">;
    for (const [user, permission] of [
      [cast.reviewer, "review"],
      [editAcl, "edit"],
    ] as const)
      await cast.admin.as.mutation(api.acl.grant, {
        workId,
        principalType: "user",
        principalId: user.id,
        permission,
      });
    const roles = {
      creator: cast.creator,
      approver: cast.approver,
      manager: cast.manager,
      reviewer: cast.reviewer,
      editAcl,
      admin: cast.admin,
      stranger: cast.stranger,
    };
    const table: Record<string, string> = {};
    for (const enabled of ["true", "false"])
      for (const allowRestricted of ["true", "false"])
        for (const lifecycle of ["active", "on_hold", "finalized"] as const)
          for (const confidentiality of ["normal", "restricted"] as const) {
            vi.stubEnv("PROCESSING_ENABLED", enabled);
            vi.stubEnv("PROCESSING_ALLOW_RESTRICTED", allowRestricted);
            await t.run((ctx) => ctx.db.patch(workId, { lifecycle, confidentiality }));
            const row: string[] = [];
            for (const [name, user] of Object.entries(roles)) {
              const status = await user.as
                .query(api.processing.status, { workId })
                .then((s) => (s.enabled ? `on(${s.kinds.join(",")})` : "off"))
                .catch(() => "forbidden");
              row.push(`${name}=${status}`);
            }
            table[
              `enabled=${enabled} restricted=${allowRestricted} ${lifecycle} ${confidentiality}`
            ] = row.join(" ");
          }
    expect(
      table["enabled=true restricted=false active normal"]!.split(" ").filter((c) =>
        c.endsWith("=on(image)"),
      ),
    ).toEqual(["creator=on(image)", "editAcl=on(image)"]);
    expect(table).toMatchSnapshot();
  });
});
