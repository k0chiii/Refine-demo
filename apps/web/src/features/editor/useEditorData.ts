import { api } from "@mf100/convex/api";
import type { Id } from "@mf100/convex/dataModel";
import {
  compareTargetLabel,
  comparisonScope,
  isFigmaUrl,
  isReviewableArtifact,
  pickCompareArtifact,
  type MediaType,
  POST_MANIFEST_NAME,
} from "@mf100/domain";
import { useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { preloadViewers } from "@/features/annotation/lazyViewers";
import { useArtifactBlob } from "@/features/annotation/useArtifactBlob";
import { useCompareSession } from "@/features/compare/useCompareSession";
import { useAutoProofread } from "@/features/proofread/useAutoProofread";
import { preloadRichComment } from "@/features/review/RichCommentField";
import { documentView } from "@/features/writing/documentView";
import { mayPersist } from "@/lib/fileCachePolicy";
import { workHint } from "@/lib/workHint";
import { defaultArtifactId } from "./defaultArtifact";
import type { DecodedText } from "./viewers";

/** 制作物・版・紙面に出す添付と、版の比較の相手を取ってくる（表示の状態は持たない） */
export function useEditorData({ workId, version }: { workId: string; version: number | null }) {
  const workData = useQuery(api.works.get, { workId });
  const me = useQuery(api.me.me, {});
  const revisions = useMemo(
    () => (workData?.revisions ?? []).filter((r) => r.reviewState !== "void"),
    [workData],
  );
  const target = useMemo(() => {
    if (!workData) return null;
    if (version === null)
      return (
        revisions.find((r) => r.id === workData.acceptingRevisionId) ??
        [...revisions].sort((a, b) => b.submittedAt - a.submittedAt)[0] ??
        null
      );
    if (version === 0)
      return (
        revisions.filter((r) => r.kind === "rough").sort((a, b) => b.sequence - a.sequence)[0] ??
        null
      );
    return revisions.find((r) => r.kind === "standard" && r.sequence === version) ?? null;
  }, [workData, revisions, version]);
  const revisionId = target?.id ?? null;
  // 媒体が分かったら、その紙面のビューア（PDF.js など）を版・ファイルの取得と並行して読み込み始める
  // 一覧・ホームで押した行から分かる媒体（workHint）で、works.get が届く前から読み込み始める
  const mediaType = workData?.work.mediaType ?? workHint(workId)?.mediaType;
  useEffect(() => {
    if (mediaType) preloadViewers(mediaType as MediaType);
  }, [mediaType]);
  // 書式つきの入力欄（TipTap）は、画面が落ち着いてから読み込んでおく（最初の読み込みは増やさない。初めて開くときの待ちを短くする）
  useEffect(() => {
    // データ節約の設定のときは先読みしない（初めて開くときに読み込む）
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const idle = window.requestIdleCallback;
    if (idle) {
      const h = idle(() => preloadRichComment(), { timeout: 4000 });
      return () => window.cancelIdleCallback(h);
    }
    const h = window.setTimeout(preloadRichComment, 2000);
    return () => window.clearTimeout(h);
  }, []);
  const dataRaw = useQuery(api.revisions.get, revisionId ? { revisionId } : "skip");
  // 版を切り替えた直後に前の版の結果が残ることがあるので、表示中の版のものだけを使う
  const data = dataRaw && revisionId && dataRaw.revision.id === revisionId ? dataRaw : undefined;
  useEffect(() => {
    if (!data) return;
    // 添付の種類が確定したら、媒体の見込みが外れていてもその種類のビューアを読み込み始める（ファイルの取得と並行）
    for (const a of data.artifacts) if (isReviewableArtifact(a)) preloadViewers(a.type);
  }, [data]);

  /** 利用者が選んだ添付（選んでいなければ既定の添付。下の artifactId） */
  const [pickedArtifactId, setArtifactId] = useState<string | null>(null);
  // 紙面に出す添付。選んでいなければ、提出の順番によらず PDF → 画像 → 文章 → 動画（動画の制作物は動画を先に。.ai などの原本は
  // 情報 › この版のファイル から落とす）。state に写さず描画のなかで決める（写すと、版が届いてから 1 回余計に描かれ、
  // 「添付がありません」が一瞬出ていた。§65）
  const artifactId: string | null = data
    ? pickedArtifactId && data.artifacts.some((a) => a.id === pickedArtifactId)
      ? pickedArtifactId
      : defaultArtifactId(data.artifacts, data.work.mediaType)
    : null;
  const artifact = data?.artifacts.find((a) => a.id === artifactId) ?? null;
  const blob = useArtifactBlob(artifact && artifact.role !== "external" ? artifact.id : null, {
    persist: mayPersist(),
  });
  // 文章添付は版スナップショットとして UTF-8 テキストに復号して保持する（F-12）
  // 文章エディタから提出した HTML は書式付きで表示し、範囲指摘のオフセットは本文の平文で数える
  const [text, setText] = useState<DecodedText>(null);
  useEffect(() => {
    if (!artifact || artifact.type !== "document" || !blob.blob) return;
    let cancelled = false;
    void blob.blob
      .text()
      .then((t) => documentView(artifact, t))
      .then((view) => {
        if (!cancelled) setText({ artifactId: artifact.id, ...view });
      });
    return () => {
      cancelled = true;
    };
  }, [artifact?.id, artifact?.type, blob.blob]);
  const carryCandidates = useQuery(
    api.comments.carryCandidates,
    data?.can.carryForward && revisionId ? { revisionId: revisionId as Id<"revisions"> } : "skip",
  );
  // 「添付を切り替え」には紙面に出せる添付（と外部リンク）だけを並べる。.ai などは 情報 › この版のファイル から落とす
  // SNS 投稿の版は、投稿のプレビュー（台帳）を先頭に置く。画像・本文を 1 つずつ開いたあとも、プレビューへ戻れるように
  const switchable = [
    ...(data?.artifacts ?? []).filter((a) => a.fileName === POST_MANIFEST_NAME),
    ...(data?.artifacts ?? []).filter((a) => isReviewableArtifact(a) || a.role === "external"),
  ];
  /** 添付の切り替えの項目（アイコンと名前）。投稿のプレビューはファイル名でなく、端末のアイコンで見分ける */
  const choiceOf = (a: (typeof switchable)[number]) =>
    a.fileName === POST_MANIFEST_NAME
      ? { icon: "smartphone", label: "投稿のプレビュー" }
      : {
          icon: "draft",
          label: `${a.role === "external" ? (a.externalUrl && isFigmaUrl(a.externalUrl) ? "Figma: " : "外部: ") : ""}${a.fileName}`,
        };

  const [compareWith, setCompareWith] = useState<string | null>(null);
  // 版比較: 同じ制作物の他の版、または別の制作物の版（利用者指示 2026-10-17）。閲覧権限は revisions.get が確かめる
  const otherRaw = useQuery(api.revisions.get, compareWith ? { revisionId: compareWith } : "skip");
  // 相手を替えた直後に前の相手の結果が残ることがあるので、いま比べている版のものだけを使う
  const other =
    otherRaw && compareWith && otherRaw.revision.id === compareWith ? otherRaw : undefined;
  const scope = other ? comparisonScope(other.work.id, workId) : "same_work";
  /** 左（比べる相手）の見出し。別の制作物なら「題名・版」 */
  const otherLabel = other
    ? compareTargetLabel(
        { workId: other.work.id, workTitle: other.work.title, revisionLabel: other.revision.label },
        workId,
      )
    : null;
  const otherArtifact = other ? pickCompareArtifact(other.artifacts, artifact, scope) : null;
  const otherBlob = useArtifactBlob(compareWith && otherArtifact ? otherArtifact.id : null, {
    persist: mayPersist(),
  });
  // 高度な版比較: ページの自動対応・スクロール同期・文章差分（features/compare）
  const cmp = useCompareSession({
    active: compareWith !== null,
    left: otherArtifact,
    right: artifact,
    leftBlob: otherBlob.blob ?? null,
    rightText: artifact && text?.artifactId === artifact.id ? text.body : null,
  });
  const auto = useAutoProofread(revisionId ?? null, data?.artifacts ?? []);

  return {
    workData,
    me,
    target,
    revisionId,
    data,
    artifactId,
    setArtifactId,
    artifact,
    blob,
    text,
    carryCandidates,
    switchable,
    choiceOf,
    compareWith,
    setCompareWith,
    other,
    crossWork: scope === "cross_work",
    otherLabel,
    otherArtifact,
    otherBlob,
    cmp,
    auto,
  };
}
