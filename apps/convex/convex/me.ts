import { accountCapabilities } from "@mf100/application";
import { parseAvatarConfig, validateAvatarConfig } from "@mf100/domain";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { runUseCase } from "./lib/errors.ts";
import { optionalUser, requireUser } from "./lib/principal.ts";
import { userDisplayName } from "./lib/users.ts";
import { vAvatarConfig } from "./lib/validators.ts";

/** ログイン中のユーザー。未ログインなら null（UI はサインイン画面へ）。 */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const auth = await optionalUser(ctx);
    if (!auth) return null;
    const { user, principal } = auth;
    return {
      id: user._id,
      name: userDisplayName(user),
      email: user.email ?? null,
      isSystemAdmin: user.isSystemAdmin ?? false,
      /** 制作物の登録・校了者の決定・グループの管理の権限（canCreateWorks・canAssignApprovers・canManageGroups）。認可はサーバーで別に確かめる */
      ...accountCapabilities(principal),
      source: user.source ?? null,
      mock: process.env.NOGIKU_MOCK_ENABLED === "true",
      /** 本人が選んだアバター（無ければ null。メールから決まる絵） */
      avatar: parseAvatarConfig(user.avatar),
    };
  },
});

/**
 * 自分のアバターを選ぶ（Humation。利用者指示 2026-10-17）。変えられるのは本人だけ。
 * null で設定を消し、メール（または ID）から決まる絵に戻す。形の検証と正規化は domain。
 */
export const setAvatar = mutation({
  args: { avatar: v.union(vAvatarConfig, v.null()) },
  handler: async (ctx, { avatar }) => {
    const { user } = await requireUser(ctx);
    return runUseCase(async () => {
      const normalized = validateAvatarConfig(avatar);
      await ctx.db.patch(user._id, { avatar: normalized ?? undefined });
      return normalized;
    });
  },
});
