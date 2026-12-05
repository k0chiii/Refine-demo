# 画面の用語集

## この文書について

この文書は、画面に出る言葉を用語として整理した一覧である。画面の文字列の全量は `docs/UI_STRINGS.md`（2689 件）にあり、文や案内文はそちらにだけ載せている。ここには語と短い名前だけを選んで載せている。

作り方は次のとおりである。`scripts/ui-strings.mjs` が TypeScript の構文木から画面に出うる日本語の文字列を拾って `UI_STRINGS.md` を作る。その一覧を読んで、語と短い名前を用語の表に、同じ物を二通りに呼んでいる箇所をゆれの表に、和語に開いた語を置き換え案の表にまとめた。各行の `path:行` は、その行に語が含まれることを確かめて載せている。件数は `UI_STRINGS.md` の「path:行」の数で数えた。

表記の方針は、2026-12-05 にオーナーが決めた次の規則である。画面では、やわらかい和語やひらがなの言い換えを使わず、カタカナ語、漢語、熟語を使う。これまでの文言の決定（`docs/UI_M3E.md` の W-01 から W-22）は尊重し、見直しになる提案にはそのことを書いた。「コメント」への統一（W-22）と「確認箇所」（コメントになる前の指摘）の呼び方はそのまま使っている。

語種の列は次の四つで示す。漢語は音読みの語、カタカナ語は外来語と英字の語、和語は訓読みの語とひらがなの語、混種語は二つ以上の種類が混じる語である。助詞は数えない。

含めていないもの。アバターの部品名（髪型、小物、色名の約 150 語。`apps/web/src/lib/avatar.ts` の 114 行から 301 行）、デモのシードデータ、ログ、テスト、開発者向けの文言、`apps/web/index.html` と `apps/web/public/manifest.webmanifest` の固定の名前（「校正システム」「校正」「制作」）。

## 用語一覧

### 画面と入口

| 用語                     | 意味                                                 | 出てくる場所                                                                      | 語種       | ゆれ                                                               |
| ------------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| 制作                     | ナビの入口。制作者の作業（版の提出・対応・下書き）   | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:189`                                 | 漢語       | なし                                                               |
| 校正                     | ナビの入口。校正者のやること一覧                     | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:190`                                 | 漢語       | なし                                                               |
| 制作物                   | ナビの入口。制作物の一覧と登録                       | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:191`                                 | 漢語       | なし                                                               |
| 表記ルール               | ナビの入口。表記の統一ルールの管理                   | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:195`                                 | 混種語     | 表記統一（`apps/web/src/features/notation/CategoryPicker.tsx:26`） |
| 管理                     | ナビの入口。システム管理者の画面                     | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:196`                                 | 漢語       | なし                                                               |
| 作る                     | ナビの「作る」メニュー。版の提出と新しく書くが入る   | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:266`                                 | 和語       | なし                                                               |
| 版を提出                 | 作るメニューの項目。提出する制作物を選ぶ             | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:260`                                 | 漢語       | なし                                                               |
| 新しく書く               | 作るメニューの項目。文章を書く制作物を選ぶ           | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:261`                                 | 和語       | なし                                                               |
| サインイン               | 入口の画面と操作                                     | サインイン `apps/web/src/routes/signin.tsx:82`                                    | カタカナ語 | なし                                                               |
| サインアウト             | アカウントメニューの項目                             | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:333`                                 | カタカナ語 | なし                                                               |
| アカウント               | 自分のアカウントのメニュー（SNS アカウントとは別）   | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:285`                                 | カタカナ語 | なし                                                               |
| 通知の設定               | アカウントメニューの項目。端末の通知を設定する       | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:308`                                 | 漢語       | なし                                                               |
| アバターを変える         | アカウントメニューの項目。顔アイコンを選び直す       | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:297`                                 | 混種語     | なし                                                               |
| アプリとしてインストール | PWA を端末に入れる項目                               | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:326`                                 | カタカナ語 | なし                                                               |
| 主要ナビゲーション       | ナビ全体の読み上げ名                                 | ナビ・アプリ枠 `apps/web/src/routes/_app.tsx:357`                                 | 混種語     | なし                                                               |
| 情報                     | 制作物の画面の引き出しのタブ。制作物の属性と校了     | 校正画面 `apps/web/src/features/editor/Editor.tsx:1654`                           | 漢語       | なし                                                               |
| 版                       | 引き出しのタブ。提出された版の一覧                   | 校正画面 `apps/web/src/features/editor/Editor.tsx:1653`                           | 漢語       | なし                                                               |
| コメント                 | 引き出しのタブ。コメントのスレッドの一覧             | 校正画面 `apps/web/src/features/editor/Editor.tsx:1652`                           | カタカナ語 | なし                                                               |
| 引き出し                 | 制作物の画面の右側のパネル（情報・版・コメント）     | 校正画面 `apps/web/src/features/editor/Editor.tsx:1647`                           | 和語       | 補助ペイン（`apps/web/src/features/writing/WriteEditor.tsx:529`）  |
| 校正画面                 | 通知の本文での、版を見てコメントを付ける画面の呼び名 | 通知・メッセージ（application） `packages/application/src/usecases/reviews.ts:70` | 漢語       | なし                                                               |
| 制作物一覧               | 制作物の一覧画面。戻り先の名前                       | 制作物の登録・編集 `apps/web/src/features/work/WorksTable.tsx:83`                 | 漢語       | なし                                                               |
| サマリー                 | ホームの概要の見出し                                 | ホーム `apps/web/src/features/home/DashboardOverview.tsx:61`                      | カタカナ語 | なし                                                               |
| 校了済み                 | 制作の画面のタブ。校了した制作物                     | 制作の一覧 `apps/web/src/routes/_app/make.tsx:113`                                | 混種語     | なし                                                               |
| 下書き                   | 制作の画面のタブ。書きかけの文章                     | 制作の一覧 `apps/web/src/routes/_app/make.tsx:112`                                | 和語       | なし                                                               |
| 文章エディタ             | 文章を書く画面                                       | 文章エディタ `apps/web/src/features/writing/EditorMismatch.tsx:18`                | 混種語     | なし                                                               |
| 投稿エディタ             | SNS 投稿を書く画面                                   | 文章エディタ `apps/web/src/features/writing/EditorMismatch.tsx:19`                | 混種語     | なし                                                               |
| 制作物の状況             | ホームの見出し。制作物の件数の概要                   | ホーム `apps/web/src/features/home/DashboardOverview.tsx:161`                     | 混種語     | なし                                                               |
| 滞っている制作物         | ホームの見出し。更新が止まっている制作物             | ホーム `apps/web/src/features/home/DashboardOverview.tsx:199`                     | 混種語     | なし                                                               |
| 状態の内訳               | ホームの見出し。状態ごとの件数                       | ホーム `apps/web/src/features/home/DashboardOverview.tsx:258`                     | 混種語     | なし                                                               |
| 校正の進み               | ホームの見出し。校正の完了の割合                     | ホーム `apps/web/src/features/home/DashboardOverview.tsx:299`                     | 混種語     | なし                                                               |
| 局別                     | ホームの見出し。局ごとの集計                         | ホーム `apps/web/src/features/home/DashboardOverview.tsx:359`                     | 漢語       | なし                                                               |

### 役割

| 用語           | 意味                                                     | 出てくる場所                                                                | 語種       | ゆれ                                                                    |
| -------------- | -------------------------------------------------------- | --------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------- |
| 制作者         | 制作物を作り版を提出する人                               | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:206`         | 漢語       | なし                                                                    |
| 校正者         | 版を確認してコメントする人                               | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:356`         | 漢語       | なし                                                                    |
| 校了権限者     | 校了を宣言できる人                                       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:531`         | 漢語       | 校了者（`apps/web/src/features/work/ApproverFields.tsx:30`）            |
| 校了者         | 校了権限者の短い呼び方。登録の欄名                       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:207`         | 漢語       | 校了権限者（`apps/web/src/lib/errors.ts:205`）                          |
| 主管           | 制作物を取りまとめる人。登録の欄名                       | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:328`                 | 漢語       | なし                                                                    |
| 制作統括       | 制作全体を統括する人。制作物の登録に関わる権限           | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:396`            | 漢語       | なし                                                                    |
| 関係者         | 制作物に関わる人。登録の欄名                             | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:209`         | 漢語       | なし                                                                    |
| システム管理者 | 管理画面を使い、権限や代を設定できる人                   | 管理 `apps/web/src/routes/_app/admin.tsx:234`                               | 混種語     | 管理者（`apps/web/src/routes/_app/admin.tsx:250`）                      |
| カテゴリ管理者 | 表記ルールのカテゴリを編集・承認する人                   | 表記ルール `apps/web/src/features/notation/CategoriesPanel.tsx:204`         | 混種語     | カテゴリの担当者（`apps/web/src/features/notation/RuleEditor.tsx:162`） |
| 担当者         | 割り当てられた人（コメントの対応・専門確認・提案の承認） | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:148`       | 漢語       | なし                                                                    |
| 委員           | 委員会の構成員。通常の制作物を見られる範囲               | サーバー（convex） `apps/convex/convex/presence.ts:43`                      | 漢語       | なし                                                                    |
| ユーザー       | システムの利用者。管理画面の一覧                         | 管理 `apps/web/src/routes/_app/admin.tsx:118`                               | カタカナ語 | ユーザ（`apps/web/src/features/team/TeamsAdmin.tsx:302`）               |
| 所属する人     | 局・担当・グループに入っている人                         | 管理（局・担当・グループ） `apps/web/src/features/team/GroupsAdmin.tsx:167` | 和語       | なし                                                                    |

### 制作物と版

| 用語                   | 意味                                                 | 出てくる場所                                                          | 語種       | ゆれ                                                                                                                                       |
| ---------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 制作物名               | 制作物の名前（登録の欄名）                           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:187`   | 漢語       | 題名（`apps/web/src/routes/_app/works/index.tsx:37`）<br>名称（`apps/web/src/lib/errors.ts:202`）                                          |
| 題名                   | 制作物の名前。並べ替えの名称                         | 制作物の登録・編集 `apps/web/src/features/work/WorksTable.tsx:99`     | 漢語       | 制作物名（`apps/web/src/features/editor/InfoTab.tsx:187`）                                                                                 |
| 大ジャンル             | 制作物の最上位の分類（グラフィック・映像・文章）     | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:226`           | 混種語     | なし                                                                                                                                       |
| 小ジャンル             | 大ジャンルの下の分類（印刷物・デジタル画像など）     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:190`   | 混種語     | なし                                                                                                                                       |
| 区分                   | 制作物の細かい区分                                   | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:474`      | 漢語       | なし                                                                                                                                       |
| 媒体                   | 制作物の媒体（PDF・画像・文章・SNS 投稿・動画・Web） | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:343`      | 漢語       | なし                                                                                                                                       |
| 目的・用途             | 制作物の目的                                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:188`   | 漢語       | なし                                                                                                                                       |
| タグ                   | 制作物に付ける印                                     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:192`   | カタカナ語 | なし                                                                                                                                       |
| 機密区分               | 通常か非公開・取扱注意か                             | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:486`      | 漢語       | なし                                                                                                                                       |
| 非公開・取扱注意       | 閲覧を個人の許可に絞る機密区分                       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:197`   | 漢語       | なし                                                                                                                                       |
| 通常                   | 機密区分の既定の値                                   | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:490`      | 漢語       | なし                                                                                                                                       |
| 納期                   | 制作物の納める期日                                   | 制作の一覧 `apps/web/src/routes/_app/make.tsx:162`                    | 漢語       | 締切（`apps/web/src/features/editor/VersionsTab.tsx:95`）<br>期限（`apps/web/src/features/notifications/NotificationPrefsSetting.tsx:14`） |
| 入稿日・投稿日・印刷日 | 制作物の公開・入稿の日                               | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:217`   | 漢語       | なし                                                                                                                                       |
| 入稿の有無             | 印刷所へ入稿するか                                   | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:225`   | 漢語       | なし                                                                                                                                       |
| 印刷する部数/枚数/個数 | 印刷の数量                                           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:233`   | 漢語       | なし                                                                                                                                       |
| サイズ・尺             | 紙面の大きさや動画の長さ                             | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:236`   | 漢語       | なし                                                                                                                                       |
| 制作日数               | 制作にかかる日数                                     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:237`   | 漢語       | なし                                                                                                                                       |
| 制作物 ID              | 旧システムの制作物の識別子                           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:196`   | 混種語     | なし                                                                                                                                       |
| 年度                   | MF の回（年度）                                      | 表記ルール `apps/web/src/features/notation/RuleTable.tsx:118`         | 漢語       | なし                                                                                                                                       |
| 局                     | 組織の大きな区分                                     | ホーム `apps/web/src/features/home/DashboardOverview.tsx:364`         | 漢語       | なし                                                                                                                                       |
| 担当                   | 局の下の小さな区分。制作担当などに使う               | 管理 `apps/web/src/routes/_app/admin.tsx:116`                         | 漢語       | なし                                                                                                                                       |
| 主管担当               | 制作物を取りまとめる担当（局・担当）                 | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:42`            | 漢語       | なし                                                                                                                                       |
| 制作担当               | 制作する担当                                         | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:42`            | 漢語       | なし                                                                                                                                       |
| 関係担当               | 関わる担当                                           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:205`   | 漢語       | なし                                                                                                                                       |
| 校了とみなす人数       | 校了に必要な校了者の人数                             | 制作物の登録・編集 `apps/web/src/features/work/ApproverFields.tsx:44` | 漢語       | なし                                                                                                                                       |
| 新版                   | 比較で新しい側の版                                   | 版の比較 `apps/web/src/features/compare/useCompareSession.tsx:251`    | 漢語       | 新しい版（`apps/web/src/features/editor/VersionsTab.tsx:53`）                                                                              |
| 旧版                   | 比較で古い側の版                                     | 版の比較 `apps/web/src/features/compare/useCompareSession.tsx:251`    | 漢語       | なし                                                                                                                                       |
| 前版                   | 一つ前の版                                           | コメントのスレッド `apps/web/src/features/review/ThreadMeta.tsx:79`   | 漢語       | なし                                                                                                                                       |
| 次版                   | 一つ後の版。持ち越し先                               | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:36`  | 漢語       | 次の版（`packages/application/src/usecases/comments.ts:797`）                                                                              |
| 最新                   | 一番新しい版                                         | 版の比較 `apps/web/src/features/compare/CrossWorkPicker.tsx:159`      | 漢語       | 最新の版（`apps/web/src/features/compare/CrossWorkPicker.tsx:139`）                                                                        |
| 校了版                 | 校了した版                                           | 版の比較 `apps/web/src/features/compare/CrossWorkPicker.tsx:161`      | 漢語       | なし                                                                                                                                       |
| 0版（ラフ）            | ラフの版。通常版の前にだけ出せる                     | 共通の表示名（domain） `packages/domain/src/revision/Revision.ts:211` | 混種語     | なし                                                                                                                                       |
| 通常版                 | 第 N 版と数える版                                    | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:560`          | 漢語       | なし                                                                                                                                       |
| 版の種別               | 提出する版が通常版かラフかの選択                     | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:557`          | 漢語       | 種類（`apps/web/src/features/notation/ProposeDialog.tsx:76`）                                                                              |
| 校正期限               | 版の校正を締め切る日時                               | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:568`          | 漢語       | 校正の締切（`apps/web/src/routes/_app/check.tsx:160`）                                                                                     |
| 今回見てほしい点       | 校正者に伝える確認観点                               | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:586`          | 和語       | 見てほしい観点（`apps/web/src/features/editor/VersionsTab.tsx:105`）<br>観点（`apps/web/src/features/editor/InfoTab.tsx:194`）             |
| 変更した点とその理由   | 版の変更内容の説明                                   | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:575`          | 和語       | 変更点（`packages/application/src/usecases/submissions.ts:449`）                                                                           |
| 提出前の確認           | 提出する人の自己点検                                 | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:598`          | 漢語       | なし                                                                                                                                       |
| この版の申告           | 写真・キャラクター・指針外の色を使うかの申告         | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:617`          | 漢語       | なし                                                                                                                                       |
| 補足                   | 版に付ける補足の記載                                 | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:632`          | 漢語       | なし                                                                                                                                       |
| 添付                   | 版に付くファイル・リンク                             | 校正画面 `apps/web/src/features/editor/Editor.tsx:1792`               | 漢語       | なし                                                                                                                                       |
| 外部リンク             | Figma やサイトの URL で出す添付                      | 共通の表示名（domain） `packages/domain/src/revision/Artifact.ts:180` | 混種語     | なし                                                                                                                                       |
| ファイル               | 添付の種類の一つ                                     | 共通の表示名（domain） `packages/domain/src/revision/Artifact.ts:182` | カタカナ語 | なし                                                                                                                                       |
| 代                     | 委員会の期（第 N 代）                                | 管理 `apps/web/src/routes/_app/admin.tsx:323`                         | 漢語       | なし                                                                                                                                       |

### 状態

状態名は対象ごとに表を分けた。同じ語が別の対象に出る場合（確認済み、無効など）は、それぞれの表に載せている。

#### 状態 › 制作物

| 用語   | 意味                                             | 出てくる場所                                       | 語種 | ゆれ |
| ------ | ------------------------------------------------ | -------------------------------------------------- | ---- | ---- |
| 下書き | まだ進めていない制作物                           | 制作の一覧 `apps/web/src/routes/_app/make.tsx:112` | 和語 | なし |
| 進行中 | 作業中の制作物                                   | 制作の一覧 `apps/web/src/routes/_app/make.tsx:111` | 漢語 | なし |
| 保留   | 一時止めた制作物                                 | 状態名（共通） `apps/web/src/lib/labels.ts:5`      | 漢語 | なし |
| 校了   | 校了した制作物。以後は新しいコメントができない   | 状態名（共通） `apps/web/src/lib/labels.ts:6`      | 漢語 | なし |
| 中止   | 取りやめた制作物。版の提出・校正・校了ができない | 状態名（共通） `apps/web/src/lib/labels.ts:7`      | 漢語 | なし |

#### 状態 › 版

| 用語     | 意味                             | 出てくる場所                                                         | 語種   | ゆれ                                                         |
| -------- | -------------------------------- | -------------------------------------------------------------------- | ------ | ------------------------------------------------------------ |
| 準備中   | 受付の前の版                     | 状態名（共通） `apps/web/src/lib/labels.ts:10`                       | 漢語   | なし                                                         |
| 受付中   | 校正を受け付けている版           | 状態名（共通） `apps/web/src/lib/labels.ts:11`                       | 混種語 | なし                                                         |
| 受付終了 | 校正の受付が終わった版           | 制作物の「版」タブ `apps/web/src/features/editor/VersionsTab.tsx:98` | 混種語 | なし                                                         |
| 無効     | 誤提出などで無効にした版         | 状態名（共通） `apps/web/src/lib/labels.ts:13`                       | 漢語   | 無効化（`apps/web/src/features/editor/VersionsTab.tsx:114`） |
| 期限到来 | 受付終了の理由。校正期限を過ぎた | 状態名（共通） `apps/web/src/lib/labels.ts:16`                       | 漢語   | なし                                                         |
| 新版提出 | 受付終了の理由。新しい版が出た   | 状態名（共通） `apps/web/src/lib/labels.ts:17`                       | 漢語   | なし                                                         |
| 無効化   | 受付終了の理由。版を無効にした   | 状態名（共通） `apps/web/src/lib/labels.ts:18`                       | 漢語   | 無効（`apps/web/src/lib/labels.ts:13`）                      |

#### 状態 › 校正の割り当て

| 用語     | 意味                                         | 出てくる場所                                                        | 語種   | ゆれ                                              |
| -------- | -------------------------------------------- | ------------------------------------------------------------------- | ------ | ------------------------------------------------- |
| 未確認   | 校正者が版をまだ開いていない                 | 状態名（共通） `apps/web/src/lib/labels.ts:41`                      | 漢語   | 未着手（`apps/web/src/routes/_app/check.tsx:69`） |
| 閲覧済み | 校正者が版を開いた                           | 状態名（共通） `apps/web/src/lib/labels.ts:42`                      | 混種語 | なし                                              |
| 校正完了 | 校正者が「校正を完了」を押した               | 校正画面 `apps/web/src/features/editor/Editor.tsx:1783`             | 漢語   | 完了（`apps/web/src/routes/_app/check.tsx:69`）   |
| 免除     | 校正の割り当て・専門確認をやらなくてよい扱い | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:427` | 漢語   | なし                                              |
| 未着手   | 校正の一覧のグループ。まだ手を付けていない   | 校正の一覧 `apps/web/src/routes/_app/check.tsx:69`                  | 漢語   | 未確認（`apps/web/src/lib/labels.ts:41`）         |
| 確認中   | 校正の一覧のグループ。見ている途中           | 校正の一覧 `apps/web/src/routes/_app/check.tsx:69`                  | 漢語   | なし                                              |

#### 状態 › コメント

| 用語           | 意味                               | 出てくる場所                                                          | 語種   | ゆれ                                                                            |
| -------------- | ---------------------------------- | --------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------- |
| 未対応         | 採否がまだ決まっていないコメント   | 状態名（共通） `apps/web/src/lib/labels.ts:33`                        | 漢語   | 未解決（`apps/web/src/features/home/DashboardOverview.tsx:68`）                 |
| 確認済み       | 制作者が見たと伝えた（採否の一つ） | 状態名（共通） `apps/web/src/lib/labels.ts:34`                        | 混種語 | なし                                                                            |
| 採用           | 指摘を採り入れる（採否の一つ）     | 状態名（共通） `apps/web/src/lib/labels.ts:35`                        | 漢語   | なし                                                                            |
| 不採用         | 指摘を採り入れない。理由が必要     | 状態名（共通） `apps/web/src/lib/labels.ts:36`                        | 漢語   | なし                                                                            |
| 次版へ持ち越し | 次の版で扱う。理由が必要           | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:691` | 混種語 | 次の版へ持ち越されました（`packages/application/src/usecases/comments.ts:797`） |
| 反映済み       | 直して反映した                     | 状態名（共通） `apps/web/src/lib/labels.ts:38`                        | 混種語 | なし                                                                            |
| 解決済み       | 解決したスレッドの絞り込みと状態   | コメントのスレッド `apps/web/src/features/review/ThreadCard.tsx:126`  | 混種語 | なし                                                                            |
| 未解決         | 解決していないスレッド             | ホーム `apps/web/src/features/home/DashboardOverview.tsx:367`         | 漢語   | なし                                                                            |

#### 状態 › 専門確認と校了

| 用語         | 意味                                               | 出てくる場所                                                        | 語種   | ゆれ |
| ------------ | -------------------------------------------------- | ------------------------------------------------------------------- | ------ | ---- |
| 未完了       | 専門確認がまだ終わっていない                       | 状態名（共通） `apps/web/src/lib/labels.ts:78`                      | 漢語   | なし |
| 確認済み     | 専門確認が済んだ（提出ファイルの検証済みにも使う） | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:520` | 混種語 | なし |
| 独立確認済み | 制作者本人の校了に必要な独立確認が済んだ           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:633` | 混種語 | なし |
| 未宣言       | 校了者がまだ宣言していない                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:780` | 漢語   | なし |
| 宣言済み     | 校了者が校了を宣言した                             | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:316` | 混種語 | なし |

#### 状態 › 提出

| 用語           | 意味                         | 出てくる場所                                                 | 語種   | ゆれ |
| -------------- | ---------------------------- | ------------------------------------------------------------ | ------ | ---- |
| 待機           | 提出ファイルの送信待ち       | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:721` | 漢語   | なし |
| 圧縮しています | 提出前に画像を軽くしている   | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:724` | 和語   | なし |
| 転送中         | 提出ファイルを送っている途中 | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:727` | 漢語   | なし |
| 確認済み       | 提出ファイルの検証が済んだ   | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:728` | 混種語 | なし |
| 失敗           | 提出ファイルの送信に失敗した | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:729` | 漢語   | なし |
| 確定処理中     | 提出を確定している途中       | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:749` | 漢語   | なし |

#### 状態 › 通知

| 用語 | 意味                           | 出てくる場所                                                         | 語種 | ゆれ |
| ---- | ------------------------------ | -------------------------------------------------------------------- | ---- | ---- |
| 未読 | まだ読んでいない通知           | 通知 `apps/web/src/features/notifications/NotificationsBell.tsx:143` | 漢語 | なし |
| 既読 | 読んだ通知（すべて既読にする） | 通知 `apps/web/src/features/notifications/NotificationsBell.tsx:128` | 漢語 | なし |

#### 状態 › 表記ルール

| 用語   | 意味                                 | 出てくる場所                                                      | 語種 | ゆれ |
| ------ | ------------------------------------ | ----------------------------------------------------------------- | ---- | ---- |
| 有効   | 表記ルールが使われている             | 表記ルール `apps/web/src/features/notation/RuleTable.tsx:135`     | 漢語 | なし |
| 無効   | 表記ルールが使われていない           | 表記ルール `apps/web/src/routes/_app/notation.tsx:289`            | 漢語 | なし |
| 必須   | 表記ルールの厳格さ。必ず直す         | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:20`  | 漢語 | なし |
| 推奨   | 表記ルールの厳格さ。直すのが望ましい | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:21`  | 漢語 | なし |
| 要確認 | 表記ルールの厳格さ。人が確かめる     | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:22`  | 漢語 | なし |
| 未処理 | 提案がまだ判断されていない           | 表記ルール `apps/web/src/features/notation/ProposalsPanel.tsx:24` | 漢語 | なし |
| 承認   | 提案が承認された                     | 表記ルール `apps/web/src/features/notation/ProposalsPanel.tsx:24` | 漢語 | なし |
| 却下   | 提案が却下された                     | 表記ルール `apps/web/src/features/notation/ProposalsPanel.tsx:24` | 漢語 | なし |

#### 状態 › 期限・比較・文章の保存

| 用語                 | 意味                             | 出てくる場所                                                   | 語種   | ゆれ |
| -------------------- | -------------------------------- | -------------------------------------------------------------- | ------ | ---- |
| 期限超過             | 期限を過ぎた制作物・版           | ホーム `apps/web/src/features/home/DashboardOverview.tsx:25`   | 漢語   | なし |
| 比較中               | 版の比較を表示している           | 版の比較 `apps/web/src/features/compare/CompareButton.tsx:134` | 漢語   | なし |
| 保存しています…      | 文章の自動保存の途中             | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:407`     | 混種語 | なし |
| 未保存の変更         | 文章に保存していない変更がある   | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:409`     | 混種語 | なし |
| 保存できませんでした | 文章の保存に失敗した             | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:411`     | 混種語 | なし |
| まだ保存していません | 文章がまだ一度も保存されていない | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:416`     | 混種語 | なし |

### 操作

| 用語               | 意味                                     | 出てくる場所                                                                      | 語種       | ゆれ                                                                                                                              |
| ------------------ | ---------------------------------------- | --------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 保存               | 変更を保存する                           | 管理 `apps/web/src/routes/_app/admin.tsx:343`                                     | 漢語       | なし                                                                                                                              |
| 保存する           | 保存のボタン                             | アカウント（アバター） `apps/web/src/features/account/AvatarPickerDialog.tsx:222` | 漢語       | なし                                                                                                                              |
| キャンセル         | ダイアログを閉じて取りやめる             | 管理 `apps/web/src/routes/_app/admin.tsx:336`                                     | カタカナ語 | 中止（`apps/web/src/features/upload/SubmitDialog.tsx:755`）<br>やめる（`apps/web/src/features/compare/CompareButton.tsx:137`）    |
| 閉じる             | ダイアログ・パネルを閉じる               | 管理 `apps/web/src/routes/_app/admin.tsx:310`                                     | 和語       | なし                                                                                                                              |
| 追加               | 項目を足す                               | 表記ルール `apps/web/src/routes/_app/notation.tsx:186`                            | 漢語       | なし                                                                                                                              |
| 削除               | コメント・返信・行などを消す             | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:154`             | 漢語       | なし                                                                                                                              |
| 訂正               | コメントの本文を直す                     | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:151`             | 漢語       | なし                                                                                                                              |
| 編集               | 制作物・項目を編集する                   | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:336`               | 漢語       | なし                                                                                                                              |
| 再開する           | 校了した制作物を理由つきで再開する       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:710`               | 漢語       | なし                                                                                                                              |
| 免除する           | 専門確認を免除する                       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:447`               | 漢語       | なし                                                                                                                              |
| 割り当てる         | 校正者を割り当てる                       | 校正の一覧 `apps/web/src/routes/_app/check.tsx:169`                               | 和語       | 割当（`apps/web/src/features/notifications/NotificationPrefsSetting.tsx:13`）                                                     |
| 校正者を割り当てる | 版に校正者を設定する                     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:331`               | 混種語     | なし                                                                                                                              |
| 担当者を設定       | コメントの対応担当を設定する             | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:424`             | 漢語       | なし                                                                                                                              |
| 登録する           | CSV の内容を登録する                     | 制作物の登録・編集 `apps/web/src/features/work/ImportWorksDialog.tsx:283`         | 漢語       | なし                                                                                                                              |
| 取り込む           | ファイルから内容を取り込む               | 表記ルール `apps/web/src/features/notation/ImportDialog.tsx:277`                  | 和語       | なし                                                                                                                              |
| 書き出す           | CSV・JSON・ZIP などの形で出す            | 制作物の登録・編集 `apps/web/src/features/work/ExportStatsDialog.tsx:58`          | 和語       | ダウンロード（`apps/web/src/features/writing/WriteToolbar.tsx:499`）<br>保存（`apps/web/src/features/social/PostReview.tsx:354`） |
| ダウンロード       | 原本などのファイルを取得する             | 校正画面のビューア `apps/web/src/features/annotation/VideoViewer.tsx:372`         | カタカナ語 | なし                                                                                                                              |
| 開く               | ファイルや画面を開く                     | 校正画面 `apps/web/src/features/editor/RevisionFiles.tsx:67`                      | 和語       | なし                                                                                                                              |
| 見る               | 一覧から開く                             | 校正の一覧 `apps/web/src/routes/_app/check.tsx:52`                                | 和語       | なし                                                                                                                              |
| 続ける             | 制作の一覧の主ボタン                     | 校正の一覧 `apps/web/src/routes/_app/check.tsx:52`                                | 和語       | なし                                                                                                                              |
| 確認する           | 校正の一覧の主ボタン                     | 校正の一覧 `apps/web/src/routes/_app/check.tsx:46`                                | 漢語       | なし                                                                                                                              |
| 校正する           | 校正の一覧の主ボタン                     | 校正の一覧 `apps/web/src/routes/_app/check.tsx:45`                                | 漢語       | なし                                                                                                                              |
| 校了する           | 校正の一覧の主ボタン                     | 校正の一覧 `apps/web/src/routes/_app/check.tsx:47`                                | 漢語       | なし                                                                                                                              |
| 対応する           | 制作の一覧の主ボタン。コメントに対応する | 制作の一覧 `apps/web/src/routes/_app/make.tsx:32`                                 | 漢語       | なし                                                                                                                              |
| 提出する           | 版を提出する                             | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:428`                      | 漢語       | なし                                                                                                                              |
| アップロードを開始 | 版のファイルを送り始める                 | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:428`                      | 混種語     | なし                                                                                                                              |
| 提出を確定する     | 版の提出を確定する                       | 版の提出 `apps/web/src/features/upload/SubmitDialog.tsx:767`                      | 漢語       | なし                                                                                                                              |
| 検索               | 検索を実行する                           | 表記ルール `apps/web/src/features/notation/SemanticRuleSearch.tsx:33`             | 漢語       | なし                                                                                                                              |
| 絞り込み           | 一覧を条件で狭める                       | 表記ルール `apps/web/src/routes/_app/notation.tsx:239`                            | 和語       | なし                                                                                                                              |
| 並べ替え           | 一覧の順番を変える                       | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:256`                       | 和語       | なし                                                                                                                              |
| 比べる             | 版を並べて比較する                       | 版の比較 `apps/web/src/features/compare/CompareButton.tsx:93`                     | 和語       | 比較（`apps/web/src/features/compare/CompareButton.tsx:134`）                                                                     |
| 試す               | 表記ルールを試す                         | 表記ルール `apps/web/src/routes/_app/notation.tsx:150`                            | 和語       | なし                                                                                                                              |
| 適用               | 設定を適用する                           | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:77`                  | 漢語       | なし                                                                                                                              |
| 決定               | 日時の選択を決定する                     | 共通部品 `apps/web/src/ui/DateField.tsx:180`                                      | 漢語       | なし                                                                                                                              |
| 更新               | 新しいバージョンに更新する               | 共通 `apps/web/src/lib/pwa.ts:15`                                                 | 漢語       | なし                                                                                                                              |
| 再試行             | 失敗した処理をもう一度行う               | 自動校正 `apps/web/src/features/proofread/AutoProofreadStatus.tsx:39`             | 漢語       | なし                                                                                                                              |
| やり直す           | 取り消した操作をやり直す                 | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:150`              | 和語       | なし                                                                                                                              |
| 元に戻す           | 直前の操作を戻す                         | アカウント（アバター） `apps/web/src/features/account/AvatarPickerDialog.tsx:185` | 和語       | なし                                                                                                                              |
| 置換               | 検索した語を置き換える                   | 文章エディタ `apps/web/src/features/writing/WritePanels.tsx:161`                  | 漢語       | なし                                                                                                                              |
| すべて置換         | 一致したものをすべて置き換える           | 文章エディタ `apps/web/src/features/writing/WritePanels.tsx:171`                  | 混種語     | なし                                                                                                                              |
| 印刷               | 文章を印刷する                           | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:155`                 | 漢語       | なし                                                                                                                              |
| 返信を送る         | 返信を投稿する                           | コメントのスレッド `apps/web/src/features/review/ReplyComposer.tsx:78`            | 混種語     | なし                                                                                                                              |
| 解決済みにする     | スレッドを解決済みにする                 | コメントのスレッド `apps/web/src/features/review/ThreadCard.tsx:126`              | 混種語     | なし                                                                                                                              |
| 不採用にする       | コメントを不採用にする                   | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:36`              | 混種語     | なし                                                                                                                              |
| 次版へ持ち越す     | コメントを次の版へ移す                   | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:36`              | 混種語     | なし                                                                                                                              |
| 担当者を解除       | 対応担当を外す                           | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:687`             | 漢語       | なし                                                                                                                              |
| ピン留め           | 制作物を一覧の上に留める                 | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:192`                       | 混種語     | なし                                                                                                                              |
| 承認               | 提案を承認する                           | 表記ルール `apps/web/src/features/notation/ProposalsPanel.tsx:24`                 | 漢語       | なし                                                                                                                              |
| 却下               | 提案を却下する                           | 表記ルール `apps/web/src/features/notation/ProposalsPanel.tsx:24`                 | 漢語       | なし                                                                                                                              |
| 提案する           | 表記ルールの提案を出す                   | 表記ルール `apps/web/src/features/notation/ProposeDialog.tsx:117`                 | 漢語       | なし                                                                                                                              |
| 無効化する         | 版を無効にする                           | 制作物の「版」タブ `apps/web/src/features/editor/VersionsTab.tsx:143`             | 漢語       | なし                                                                                                                              |
| 中止する           | 制作物を中止する                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:731`               | 漢語       | なし                                                                                                                              |
| 校了を宣言する     | 校了の宣言を出す                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:655`               | 漢語       | なし                                                                                                                              |
| 校了を確定する     | 例外校了などを確定する                   | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:655`               | 漢語       | なし                                                                                                                              |

### コメントと校正

| 用語               | 意味                                             | 出てくる場所                                                                      | 語種       | ゆれ                                                            |
| ------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------- |
| 返信               | コメントへの返事                                 | コメントのスレッド `apps/web/src/features/review/ReplyComposer.tsx:67`            | 漢語       | なし                                                            |
| スレッド           | コメントとその返信のまとまり                     | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:261`             | カタカナ語 | なし                                                            |
| メンション         | 相手を指名して通知する                           | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:11`        | カタカナ語 | なし                                                            |
| リアクション       | コメントに付ける短い反応                         | 共通部品 `apps/web/src/ui/Reactions.tsx:67`                                       | カタカナ語 | なし                                                            |
| 採否               | コメントを採用するかの判断                       | 状態名（共通） `apps/web/src/lib/labels.ts:86`                                    | 漢語       | なし                                                            |
| 対応担当           | コメントに対応する人                             | 状態名（共通） `apps/web/src/lib/labels.ts:87`                                    | 漢語       | なし                                                            |
| 位置なしでコメント | 場所を指さずにコメントする                       | 校正画面 `apps/web/src/features/editor/Editor.tsx:1560`                           | 混種語     | なし                                                            |
| 引用               | 引用文の書式                                     | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:509`       | 漢語       | なし                                                            |
| 本文               | コメント・投稿の本文                             | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:460`                        | 漢語       | なし                                                            |
| 本文の訂正         | コメント本文の直し                               | コメントのスレッド `apps/web/src/features/review/ThreadPanel.tsx:350`             | 漢語       | なし                                                            |
| 校正を完了         | 校正者が自分の校正を終える                       | 校正画面 `apps/web/src/features/editor/Editor.tsx:1780`                           | 漢語       | なし                                                            |
| 校正の締切         | 版の校正を受け付ける期限                         | 校正の一覧 `apps/web/src/routes/_app/check.tsx:160`                               | 混種語     | 校正期限（`apps/web/src/features/upload/SubmitDialog.tsx:568`） |
| 専門確認           | 専門家による確認の依頼（写真・外国語・規則など） | 校正の一覧 `apps/web/src/routes/_app/check.tsx:58`                                | 漢語       | なし                                                            |
| 独立確認           | 制作者以外が行う校了前の確認                     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:516`               | 漢語       | なし                                                            |
| 確認箇所           | 表記の検査で見つかった、コメントになる前の箇所   | 表記ルール `apps/web/src/features/notation/RuleTester.tsx:37`                     | 漢語       | なし                                                            |
| 校了を宣言         | 校了者が校了の意思を表す                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:311`               | 漢語       | なし                                                            |
| 例外校了           | 未対応が残るまま理由つきで校了する               | 状態名（共通） `apps/web/src/lib/labels.ts:65`                                    | 漢語       | なし                                                            |
| 合意事項           | 外部で決めた結論をコメントとして残す種類         | 状態名（共通） `apps/web/src/lib/labels.ts:24`                                    | 漢語       | なし                                                            |
| 持ち越し           | 未解決のコメントを次の版へ移す                   | 共通の表示名（domain） `packages/domain/src/work/workStats.ts:155`                | 和語       | なし                                                            |
| 自動校正           | 表記ルールでの自動検査                           | 状態名（共通） `apps/web/src/lib/labels.ts:94`                                    | 漢語       | なし                                                            |
| 修正提案           | コメントの種類。直し方の提案                     | 状態名（共通） `apps/web/src/lib/labels.ts:21`                                    | 漢語       | なし                                                            |
| 質問               | コメントの種類                                   | 状態名（共通） `apps/web/src/lib/labels.ts:22`                                    | 漢語       | なし                                                            |
| 議論               | コメントの種類                                   | 状態名（共通） `apps/web/src/lib/labels.ts:23`                                    | 漢語       | なし                                                            |
| 重大               | コメントの重大度の最上位                         | 状態名（共通） `apps/web/src/lib/labels.ts:27`                                    | 漢語       | なし                                                            |
| 重要               | コメントの重大度                                 | 状態名（共通） `apps/web/src/lib/labels.ts:28`                                    | 漢語       | なし                                                            |
| 軽微               | コメントの重大度の最下位                         | 状態名（共通） `apps/web/src/lib/labels.ts:29`                                    | 漢語       | なし                                                            |
| 重ねて比較         | 二つの版を重ねて見る                             | 校正画面 `apps/web/src/features/editor/Editor.tsx:2010`                           | 混種語     | なし                                                            |
| 左右に並べる       | 二つの版を横に並べる                             | 校正画面 `apps/web/src/features/editor/Editor.tsx:2010`                           | 混種語     | なし                                                            |
| ページの対応       | 版どうしのページの対応づけ                       | 版の比較 `apps/web/src/features/compare/PageMappingDialog.tsx:71`                 | 漢語       | なし                                                            |
| 差分               | 文章の版の違い                                   | 校正画面 `apps/web/src/features/editor/Editor.tsx:1990`                           | 漢語       | なし                                                            |
| ピン               | コメントの位置を示す印                           | 校正画面 `apps/web/src/features/editor/Editor.tsx:136`                            | カタカナ語 | なし                                                            |
| 範囲               | 動画・文章のコメントの範囲                       | 校正画面のビューア `apps/web/src/features/annotation/VideoViewer.tsx:540`         | 漢語       | なし                                                            |
| 時点               | 動画のコメントの時刻                             | 処理（派生プレビュー） `apps/web/src/features/processing/ProcessingTools.tsx:131` | 漢語       | なし                                                            |
| フレーム           | Figma のフレーム                                 | 校正画面のビューア `apps/web/src/features/annotation/FigmaEmbedViewer.tsx:103`    | カタカナ語 | なし                                                            |
| ライブ表示         | Web のサイトを実際の表示で見る                   | 校正画面のビューア `apps/web/src/features/annotation/WebLiveViewer.tsx:435`       | 混種語     | なし                                                            |
| 拡大               | 表示倍率を上げる                                 | 校正画面 `apps/web/src/features/editor/Editor.tsx:1935`                           | 漢語       | なし                                                            |
| 幅に合わせる       | 表示をページ幅に合わせる                         | 校正画面 `apps/web/src/features/editor/Editor.tsx:1929`                           | 混種語     | なし                                                            |
| スクロール同期     | 比較の二つの表示を同時に動かす                   | 校正画面 `apps/web/src/features/editor/Editor.tsx:1976`                           | 混種語     | なし                                                            |

### 通知

| 用語                               | 意味                                   | 出てくる場所                                                                             | 語種       | ゆれ                                                                                |
| ---------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| 新しい版が提出されました           | 版の提出の通知                         | 通知・メッセージ（application） `packages/application/src/usecases/submissions.ts:447`   | 混種語     | なし                                                                                |
| 校正を割り当てられました           | 校正の割り当ての通知                   | 通知・メッセージ（application） `packages/application/src/usecases/reviews.ts:66`        | 混種語     | なし                                                                                |
| 新しいコメント                     | コメントの通知                         | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:192`      | 混種語     | なし                                                                                |
| コメントに返信がありました         | 返信の通知                             | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:291`      | 混種語     | なし                                                                                |
| メンションされました               | メンションの通知                       | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:459`      | 混種語     | なし                                                                                |
| コメントの採否が決まりました       | 採否の通知                             | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:512`      | 混種語     | なし                                                                                |
| コメントの対応担当になりました     | 対応担当の通知                         | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:555`      | 混種語     | なし                                                                                |
| コメントが次の版へ持ち越されました | 持ち越しの通知                         | 通知・メッセージ（application） `packages/application/src/usecases/comments.ts:797`      | 混種語     | なし                                                                                |
| 専門確認を依頼されました           | 専門確認の依頼の通知                   | 通知・メッセージ（application） `packages/application/src/usecases/checks.ts:52`         | 混種語     | なし                                                                                |
| 専門確認が完了しました             | 専門確認の完了の通知                   | 通知・メッセージ（application） `packages/application/src/usecases/checks.ts:107`        | 混種語     | なし                                                                                |
| 校正の締切が近づいています         | 期限接近の通知                         | 通知・メッセージ（application） `packages/application/src/usecases/reviews.ts:128`       | 混種語     | 期限接近（`apps/web/src/lib/labels.ts:90`）                                         |
| 制作物が校了しました               | 校了の通知                             | 通知・メッセージ（application） `packages/application/src/usecases/approvals.ts:159`     | 混種語     | なし                                                                                |
| 制作物が例外校了しました           | 例外校了の通知                         | 通知・メッセージ（application） `packages/application/src/usecases/approvals.ts:159`     | 混種語     | なし                                                                                |
| 校了が解除されました               | 校了の再開の通知                       | 通知・メッセージ（application） `packages/application/src/usecases/approvals.ts:207`     | 混種語     | なし                                                                                |
| 版が無効になりました               | 版の無効化の通知                       | 通知・メッセージ（application） `packages/application/src/usecases/submissions.ts:497`   | 混種語     | 無効化（`apps/web/src/lib/labels.ts:93`）                                           |
| 自動校正が終わりました             | 自動校正の完了の通知                   | 通知・メッセージ（application） `packages/application/src/usecases/autoProofread.ts:271` | 混種語     | なし                                                                                |
| 表記ルールの提案が届きました       | 提案の通知                             | 通知・メッセージ（application） `packages/application/src/usecases/notation.ts:645`      | 混種語     | なし                                                                                |
| 表記ルールの提案が承認されました   | 提案の結果の通知                       | 通知・メッセージ（application） `packages/application/src/usecases/notation.ts:796`      | 混種語     | なし                                                                                |
| 表記ルールの提案が却下されました   | 提案の結果の通知                       | 通知・メッセージ（application） `packages/application/src/usecases/notation.ts:797`      | 混種語     | なし                                                                                |
| 閲覧できない制作物の通知です       | 見る権限がない制作物の通知の伏せた題名 | 通知・メッセージ（application） `packages/application/src/usecases/notifications.ts:64`  | 混種語     | なし                                                                                |
| 削除されたコメントの通知です       | 消えたコメントの通知の伏せた本文       | 通知・メッセージ（application） `packages/application/src/usecases/notifications.ts:88`  | 混種語     | なし                                                                                |
| 新しい通知                         | 端末の通知で内容を伏せるときの題名     | 共通の表示名（domain） `packages/domain/src/notification/push.ts:161`                    | 混種語     | なし                                                                                |
| 非公開の制作物                     | 端末の通知で伏せる制作物名             | 共通の表示名（domain） `packages/domain/src/notification/push.ts:171`                    | 漢語       | なし                                                                                |
| 通知の種類                         | 通知の設定の見出し                     | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:56`               | 漢語       | 通知の内容（`apps/web/src/features/notifications/NotificationPrefsSetting.tsx:41`） |
| メンション                         | 通知の種類の一つ                       | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:11`               | カタカナ語 | なし                                                                                |
| 返信・コメント                     | 通知の種類の一つ                       | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:12`               | 混種語     | なし                                                                                |
| 割当・確認依頼                     | 通知の種類の一つ                       | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:13`               | 漢語       | 割り当て（`apps/web/src/lib/labels.ts:84`）                                         |
| 期限・リマインド                   | 通知の種類の一つ                       | 通知 `apps/web/src/features/notifications/NotificationPrefsSetting.tsx:14`               | 混種語     | なし                                                                                |
| バナー                             | 端末に出る通知の表示                   | 通知 `apps/web/src/features/notifications/PushSetting.tsx:33`                            | カタカナ語 | 知らせ（`apps/web/src/features/notifications/NotificationPrompt.tsx:85`）           |

### SNS

| 用語                 | 意味                                | 出てくる場所                                                            | 語種       | ゆれ |
| -------------------- | ----------------------------------- | ----------------------------------------------------------------------- | ---------- | ---- |
| SNS アカウント       | 投稿に使う SNS のアカウント         | 管理 `apps/web/src/routes/_app/admin.tsx:119`                           | カタカナ語 | なし |
| SNS 投稿             | 制作物の媒体の一つ。投稿文と画像    | 校正画面 `apps/web/src/features/editor/Editor.tsx:1001`                 | カタカナ語 | なし |
| 投稿先               | 投稿するアカウント                  | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:422`              | 混種語     | なし |
| サービス             | SNS の種別（Instagram・X）          | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:425`              | カタカナ語 | なし |
| 表示名               | SNS アカウントの表示名              | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:435`              | 漢語       | なし |
| ユーザー名（@ なし） | SNS アカウントのユーザー名          | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:444`              | カタカナ語 | なし |
| 形式                 | 投稿の形式                          | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:508`              | 漢語       | なし |
| フィード（1 枚）     | Instagram の投稿形式                | 共通の表示名（domain） `packages/domain/src/social/post.ts:21`          | カタカナ語 | なし |
| カルーセル（複数枚） | Instagram の複数枚の形式            | 共通の表示名（domain） `packages/domain/src/social/post.ts:22`          | カタカナ語 | なし |
| ストーリーズ         | Instagram のストーリーズ形式        | SNS 投稿 `apps/web/src/features/social/preview/PostPreview.tsx:673`     | カタカナ語 | なし |
| ポスト               | X の投稿                            | 共通の表示名（domain） `packages/domain/src/social/post.ts:24`          | カタカナ語 | なし |
| 画像                 | 投稿の画像。媒体の一つ              | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:525`              | 漢語       | なし |
| 代替テキスト         | 画像の読み上げ用の説明              | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:548`              | 混種語     | なし |
| 切り抜き             | 画像のトリミング                    | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:561`              | 和語       | なし |
| 元の比率             | 切り抜かない画像の縦横比            | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:571`              | 混種語     | なし |
| ハッシュタグ         | 投稿に付ける語                      | 共通の表示名（domain） `packages/domain/src/social/post.ts:180`         | カタカナ語 | なし |
| フォロワー           | プレビューのフォロワーの表示        | SNS 投稿 `apps/web/src/features/social/preview/PostPreview.tsx:792`     | カタカナ語 | なし |
| 認証バッジ           | アカウントの認証の印                | SNS 投稿 `apps/web/src/features/social/ProfilesAdmin.tsx:79`            | 混種語     | なし |
| 自己紹介             | SNS アカウントの紹介文              | SNS 投稿 `apps/web/src/features/social/ProfilesAdmin.tsx:204`           | 漢語       | なし |
| アイコン             | SNS アカウントの画像                | SNS 投稿 `apps/web/src/features/social/ProfilesAdmin.tsx:169`           | カタカナ語 | なし |
| プレビュー           | 投稿の見え方の確認                  | SNS 投稿 `apps/web/src/features/social/PostEditor.tsx:719`              | カタカナ語 | なし |
| 安全領域             | UI と重ならない範囲の目安           | SNS 投稿 `apps/web/src/features/social/preview/PreviewSettings.tsx:203` | 漢語       | なし |
| 機種                 | プレビューの端末の種類              | SNS 投稿 `apps/web/src/features/social/preview/PreviewSettings.tsx:80`  | 漢語       | なし |
| 本体の色             | プレビューの端末の色                | SNS 投稿 `apps/web/src/features/social/preview/PreviewSettings.tsx:92`  | 混種語     | なし |
| 投稿用に書き出す     | 投稿の本文と画像を出力する          | SNS 投稿 `apps/web/src/features/social/PostReview.tsx:335`              | 混種語     | なし |
| 本文をコピー         | 投稿の本文をコピーする              | SNS 投稿 `apps/web/src/features/social/PostReview.tsx:350`              | 混種語     | なし |
| ZIP で保存           | 本文と画像などを ZIP にして保存する | SNS 投稿 `apps/web/src/features/social/PostReview.tsx:354`              | カタカナ語 | なし |

### 文章

| 用語               | 意味                       | 出てくる場所                                                                | 語種       | ゆれ |
| ------------------ | -------------------------- | --------------------------------------------------------------------------- | ---------- | ---- |
| 書式               | 文字や段落の見た目         | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:338` | 漢語       | なし |
| 太字               | 書式。太い文字             | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:478` | 和語       | なし |
| 斜体               | 書式。傾けた文字           | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:484` | 漢語       | なし |
| 下線               | 書式。文字の下に線         | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:97`         | 漢語       | なし |
| 取り消し線         | 書式。文字に線を引く       | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:490` | 混種語     | なし |
| 上付き             | 書式。文字を上に寄せる     | 文章エディタ `apps/web/src/features/writing/WriteToolbar.tsx:390`           | 混種語     | なし |
| 下付き             | 書式。文字を下に寄せる     | 文章エディタ `apps/web/src/features/writing/WriteToolbar.tsx:397`           | 混種語     | なし |
| 見出し 1           | 段落スタイル。最大の見出し | 文章エディタ `apps/web/src/features/writing/extensions.ts:53`               | 漢語       | なし |
| 標準テキスト       | 段落スタイル。本文         | 文章エディタ `apps/web/src/features/writing/extensions.ts:52`               | 混種語     | なし |
| 段落スタイル       | 段落の種類                 | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:94`         | 混種語     | なし |
| 箇条書き           | リストの種類               | コメントのスレッド `apps/web/src/features/review/RichCommentEditor.tsx:497` | 和語       | なし |
| 番号付きリスト     | リストの種類               | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:107`        | 混種語     | なし |
| チェックリスト     | リストの種類               | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:108`        | カタカナ語 | なし |
| インデント増       | 字下げを増やす             | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:110`        | 混種語     | なし |
| 中央揃え           | 文字の配置                 | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:111`        | 混種語     | なし |
| 区切り線           | 本文に入れる線             | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:121`        | 漢語       | なし |
| 表                 | 本文に入れる表             | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:120`        | 漢語       | なし |
| リンクを挿入       | 文字にリンクを付ける       | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:39`            | 混種語     | なし |
| 文字の色           | 書式。文字の色             | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:99`         | 混種語     | なし |
| ハイライトの色     | 書式。背景の色             | 文章エディタ `apps/web/src/features/writing/MobileFormatBar.tsx:100`        | 混種語     | なし |
| 文字カウント       | 文字数の表示               | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:110`           | 混種語     | なし |
| 検索と置換         | 語を探して置き換える       | 文章エディタ `apps/web/src/features/writing/WriteEditor.tsx:51`             | 混種語     | なし |
| ショートカット一覧 | キー操作の一覧             | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:156`           | 混種語     | なし |
| 補助ペイン         | 文章エディタの横のパネル   | 文章エディタ `apps/web/src/features/writing/WriteEditor.tsx:529`            | 混種語     | なし |
| 共同編集           | 複数人で同じ文章を編集する | 文章エディタ `apps/web/src/features/writing/WriteEditor.tsx:577`            | 漢語       | なし |

### 表記ルール

| 用語           | 意味                                     | 出てくる場所                                                        | 語種       | ゆれ |
| -------------- | ---------------------------------------- | ------------------------------------------------------------------- | ---------- | ---- |
| ルール         | 表記の統一ルール一つ                     | 表記ルール `apps/web/src/routes/_app/notation.tsx:147`              | カタカナ語 | なし |
| 提案           | ルールの追加・変更・誤表記の報告の提案   | 表記ルール `apps/web/src/routes/_app/notation.tsx:148`              | 漢語       | なし |
| カテゴリ       | ルールの分類（一般・企画対応・文書など） | 表記ルール `apps/web/src/routes/_app/notation.tsx:149`              | カタカナ語 | なし |
| 統一表記       | 正しいとする表記                         | 表記ルール `apps/web/src/features/notation/ProposeDialog.tsx:98`    | 漢語       | なし |
| 誤表記         | 直すべき表記                             | 表記ルール `apps/web/src/features/notation/ProposeDialog.tsx:94`    | 漢語       | なし |
| 正規表現       | 誤表記を式で指定する書き方               | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:214`      | 漢語       | なし |
| 例外           | ルールを適用しない条件                   | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:232`      | 漢語       | なし |
| 厳格さ         | 必須・推奨・要確認の区別                 | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:299`      | 漢語       | なし |
| 優先度         | ルールの優先の度合い                     | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:330`      | 漢語       | なし |
| 適用範囲       | ルールを使うカテゴリ                     | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:339`      | 漢語       | なし |
| 言語           | ルールの言語（日本語・英語・中国語）     | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:311`      | 漢語       | なし |
| ルール ID      | ルールの識別子                           | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:185`      | 混種語     | なし |
| 項目名         | ルールの題名                             | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:194`      | 漢語       | なし |
| 継承           | 上のカテゴリのルールを引き受ける         | 表記ルール `apps/web/src/features/notation/CategoriesPanel.tsx:65`  | 漢語       | なし |
| 運用メモ       | カテゴリの方針の説明                     | 表記ルール `apps/web/src/features/notation/CategoriesPanel.tsx:192` | 混種語     | なし |
| 無視           | 確認箇所をこの画面でだけ消す             | 表記ルール `apps/web/src/features/notation/NotationPanel.tsx:245`   | 漢語       | なし |
| 改訂           | ルールの更新の回数                       | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:418`      | 漢語       | なし |
| 変更履歴       | ルールの変更の記録                       | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:414`      | 漢語       | なし |
| 一般           | 表記ルールのカテゴリ。基本のルール       | 文章エディタ `apps/web/src/features/writing/WriteDialogs.tsx:149`   | 漢語       | なし |
| 企画対応       | 表記ルールのカテゴリ。企画向けの文書     | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:110`   | 漢語       | なし |
| 文書           | 表記ルールのカテゴリ。委員会の公式文書   | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:118`   | 漢語       | なし |
| 固有名詞・文法 | 表記ルールのカテゴリ                     | 共通の表示名（domain） `packages/domain/src/notation/rule.ts:86`    | 漢語       | なし |
| AI の候補      | AI が出した校正の候補（コメントの題名）  | 表記ルール `apps/web/src/features/notation/AiAssist.tsx:80`         | カタカナ語 | なし |

### 管理と権限

| 用語             | 意味                                         | 出てくる場所                                                               | 語種       | ゆれ |
| ---------------- | -------------------------------------------- | -------------------------------------------------------------------------- | ---------- | ---- |
| 閲覧権限         | 制作物ごとの個人の権限                       | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:573`        | 漢語       | なし |
| 閲覧             | 権限の段階。見られる                         | 状態名（共通） `apps/web/src/lib/labels.ts:47`                             | 漢語       | なし |
| 編集（制作委任） | 権限の段階。制作を任せる                     | 状態名（共通） `apps/web/src/lib/labels.ts:49`                             | 漢語       | なし |
| 個人の許可       | 非公開の制作物を見られる個人の設定           | 制作物の登録・編集 `apps/web/src/features/work/AclPanel.tsx:72`            | 漢語       | なし |
| 非公開           | 個人の許可がないと見られない                 | 管理 `apps/web/src/routes/_app/admin.tsx:189`                              | 漢語       | なし |
| 監査ログ         | 操作の記録の画面                             | 管理 `apps/web/src/routes/_app/admin.tsx:120`                              | 混種語     | なし |
| グループ         | 人をまとめた単位。メンション・割り当てに使う | 管理 `apps/web/src/routes/_app/admin.tsx:117`                              | カタカナ語 | なし |
| 局のコード       | 局の短い名前                                 | 管理（局・担当・グループ） `apps/web/src/features/team/TeamsAdmin.tsx:278` | 漢語       | なし |
| 絵文字           | 局・担当の目印                               | 管理（局・担当・グループ） `apps/web/src/features/team/TeamsAdmin.tsx:292` | 漢語       | なし |
| CSV で一括登録   | 制作物を CSV でまとめて登録する              | 管理 `apps/web/src/routes/_app/admin.tsx:131`                              | 混種語     | なし |
| 雛形を書き出す   | CSV の見出し付きの見本を出力する             | 管理 `apps/web/src/routes/_app/admin.tsx:91`                               | 混種語     | なし |
| 集計を書き出す   | 制作物の集計を CSV で出力する                | 管理 `apps/web/src/routes/_app/admin.tsx:93`                               | 混種語     | なし |
| 照合             | CSV の人・担当を登録済みの人・担当に合わせる | 管理（局・担当・グループ） `apps/web/src/features/team/TeamsAdmin.tsx:474` | 漢語       | なし |
| 担当を追加       | 局の下に担当を作る                           | 管理（局・担当・グループ） `apps/web/src/features/team/TeamsAdmin.tsx:127` | 漢語       | なし |
| 局を追加         | 局を作る                                     | 管理（局・担当・グループ） `apps/web/src/features/team/TeamsAdmin.tsx:197` | 漢語       | なし |
| 権限なし         | 取り込みの結果。権限がない                   | 表記ルール `apps/web/src/features/notation/ImportDialog.tsx:231`           | 漢語       | なし |

### エラーと案内

| 用語                       | 意味                               | 出てくる場所                                                                | 語種   | ゆれ |
| -------------------------- | ---------------------------------- | --------------------------------------------------------------------------- | ------ | ---- |
| 読み込んでいます           | 一覧・画面の読み込み中の表示       | ホーム `apps/web/src/routes/_app/feedback/$threadId.tsx:17`                 | 和語   | なし |
| 再読み込み                 | 画面を読み込み直す                 | 校正画面のビューア `apps/web/src/features/annotation/WebLiveViewer.tsx:505` | 混種語 | なし |
| オフラインです             | 通信できない状態の案内             | 共通 `apps/web/src/lib/pwa.ts:77`                                           | 混種語 | なし |
| オンラインに戻りました     | 通信が戻った案内                   | 共通 `apps/web/src/lib/pwa.ts:86`                                           | 混種語 | なし |
| 新しいバージョンがあります | アプリの更新の案内                 | 共通 `apps/web/src/lib/pwa.ts:15`                                           | 混種語 | なし |
| 未入力                     | 値がない                           | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:188`         | 漢語   | なし |
| 未設定                     | 設定していない                     | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:249`         | 漢語   | なし |
| 未選択                     | 選んでいない                       | 制作物の登録・編集 `apps/web/src/features/work/WorkForm.tsx:224`            | 漢語   | なし |
| 指定なし                   | 条件を付けない                     | 制作物の一覧 `apps/web/src/routes/_app/works/index.tsx:227`                 | 漢語   | なし |
| なし                       | 該当がない                         | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:196`         | 和語   | なし |
| （不明なユーザー）         | 削除されたなどで名前が分からない人 | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:178`         | 混種語 | なし |
| （不明な担当）             | 名前が分からない担当               | 制作物の「情報」タブ `apps/web/src/features/editor/InfoTab.tsx:176`         | 混種語 | なし |
| 無題                       | 題名のない下書き                   | 制作の一覧 `apps/web/src/routes/_app/make.tsx:237`                          | 漢語   | なし |
| 変更できません             | 取り込みで変えられない項目         | 表記ルール `apps/web/src/features/notation/RuleEditor.tsx:185`              | 混種語 | なし |
| 重複                       | 取り込みで同じ行がある             | 表記ルール `apps/web/src/features/notation/ImportDialog.tsx:164`            | 漢語   | なし |
| 上書き                     | 取り込みで既存を置き換える         | 表記ルール `apps/web/src/features/notation/ImportDialog.tsx:234`            | 和語   | なし |
| 既存のため除外             | 取り込みで既にあるので入れない     | 表記ルール `apps/web/src/features/notation/ImportDialog.tsx:235`            | 混種語 | なし |
| 確認が必要                 | 取り込みで行に問題がある           | 制作物の登録・編集 `apps/web/src/features/work/ImportWorksDialog.tsx:283`   | 漢語   | なし |
| 同名が複数                 | 取り込みで名前が一致する相手が複数 | 制作物の登録・編集 `apps/web/src/features/work/ImportWorksDialog.tsx:46`    | 混種語 | なし |
| 見つからない               | 取り込みで相手がいない             | 制作物の登録・編集 `apps/web/src/features/work/ImportWorksDialog.tsx:46`    | 和語   | なし |

## 表記のゆれ

同じ物を二通り以上に呼んでいる箇所を、今の `UI_STRINGS.md` で確かめて並べた。W-06 で直した「作品」「持越」「剥奪」「付与」「〜済」は、今は画面に残っていない（0 件）。件数は `path:行` の数である。提案は一つの形に決める案で、決定はオーナーが行う。

| 番号 | 対象                   | 形ごとの件数と場所                                                                                                                                                                                                                                                                                                                                                         | 提案する形                                                         | 補足                                                                                                                                   |
| ---- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | 校正の期限             | 校正の締切 9 件（`apps/web/src/routes/_app/check.tsx:160`）<br>校正期限 4 件（`apps/web/src/features/upload/SubmitDialog.tsx:290`）<br>締切（上の二つ以外） 7 件（`apps/web/src/features/editor/VersionsTab.tsx:95`）<br>期限（校正期限以外。期限超過・期限接近・期限到来など） 9 件（`apps/web/src/features/home/DashboardOverview.tsx:25`）                              | 期限                                                               | 納期は制作物の納める日で別の語なので残す。通知の題名「校正の締切が近づいています」と通知の種類名「期限接近」も同じ物を指す             |
| 2    | 割り当て               | 割り当て（未割り当てを含む） 14 件（`apps/web/src/routes/_app/check.tsx:169`）<br>割当 1 件（`apps/web/src/features/notifications/NotificationPrefsSetting.tsx:13`）                                                                                                                                                                                                       | 割り当て                                                           | W-06 の決定どおり。通知の種類名「割当・確認依頼」を直す                                                                                |
| 3    | 次の版                 | 次版 6 件（`apps/web/src/features/review/ThreadPanel.tsx:36`）<br>次の版 2 件（`packages/application/src/usecases/comments.ts:797`）                                                                                                                                                                                                                                       | 次版                                                               | 持ち越し先の版の呼び名。ボタンと状態名は「次版」。通知の題名とエラーが「次の版」                                                       |
| 4    | 校了を宣言できる人     | 校了権限者 17 件（`apps/web/src/routes/signin.tsx:22`）<br>校了者 16 件（`apps/web/src/features/editor/InfoTab.tsx:207`）                                                                                                                                                                                                                                                  | 校了権限者                                                         | W-07 の決定どおり。登録 CSV の列名「校了者」は委員会の制作物 DB の項目名なので残す                                                     |
| 5    | システム管理者         | システム管理者 8 件（`apps/web/src/routes/_app/admin.tsx:102`）<br>管理者（単独） 6 件（`apps/web/src/routes/_app/admin.tsx:250`）                                                                                                                                                                                                                                         | システム管理者                                                     | 「制作物の担当は管理者が登録します」などの管理者は、管理画面を使うシステム管理者を指す                                                 |
| 6    | カテゴリを承認する人   | カテゴリ管理者 1 件（`apps/web/src/features/notation/CategoriesPanel.tsx:204`）<br>カテゴリの担当者 1 件（`apps/web/src/features/notation/RuleEditor.tsx:162`）                                                                                                                                                                                                            | カテゴリ管理者                                                     | 表記ルールの提案を承認する人。画面の見出しは「カテゴリ管理者」                                                                         |
| 7    | 無効になった版の呼び名 | 無効（状態名） 1 件（`apps/web/src/lib/labels.ts:13`）<br>無効化（受付終了の理由） 1 件（`apps/web/src/lib/labels.ts:18`）<br>無効になりました・無効にしました（通知） 2 件（`packages/application/src/usecases/submissions.ts:497`）                                                                                                                                      | 無効                                                               | 状態名は「無効」、操作は「無効化」と分け、受付終了の理由の表示も「無効」にそろえる                                                     |
| 8    | 決着していないコメント | 未対応 8 件（`apps/web/src/routes/_app/make.tsx:155`）<br>未解決 6 件（`apps/web/src/routes/_app/check.tsx:63`）                                                                                                                                                                                                                                                           | 未対応                                                             | 「未対応」は採否の状態名。「未解決」は絞り込みと見出し。意味が重なるので、見出し側を「未対応」にそろえるかを決める必要がある           |
| 9    | 校正者ごとの状態名     | 未確認・閲覧済み・校正完了（labels.ts の割り当て状態） 4 件（`apps/web/src/features/editor/Editor.tsx:1783`）<br>未着手・確認中・完了（校正の一覧のグループ） 3 件（`apps/web/src/routes/_app/check.tsx:69`）                                                                                                                                                              | 未確認・閲覧済み・校正完了（状態名に統一）                         | 同じ割り当ての状態を二通りの語で呼ぶ。校正の一覧に出る語を状態名にそろえる案が小さい変更で済む                                         |
| 10   | 新しい版・古い版       | 新版 10 件（`apps/web/src/features/compare/PageMappingDialog.tsx:109`）<br>新しい版 2 件（`apps/web/src/features/editor/VersionsTab.tsx:53`）<br>旧版 9 件（`apps/web/src/features/compare/useCompareSession.tsx:159`）<br>前版 3 件（`apps/web/src/features/editor/Editor.tsx:1593`）<br>最新版・最新の版 3 件（`apps/web/src/features/compare/CrossWorkPicker.tsx:139`） | 新版・旧版（比較）、前版・次版（時系列）                           | 比較の左右は「新版・旧版」、時系列は「前版・次版」と使い分けている。「新しい版」は通知の題名とボタンに出る自然な言い方なので残してよい |
| 11   | 種類と種別             | 種類 4 件（`apps/web/src/features/notation/ProposeDialog.tsx:76`）<br>種別 2 件（`apps/web/src/features/editor/InfoTab.tsx:479`）                                                                                                                                                                                                                                          | 種類                                                               | 提案・例外・通知は「種類」、版・専門確認は「種別」                                                                                     |
| 12   | 見てほしい点           | 見てほしい観点・観点 3 件（`apps/web/src/features/editor/InfoTab.tsx:194`）<br>見てほしい点 3 件（`apps/web/src/features/upload/SubmitDialog.tsx:586`）                                                                                                                                                                                                                    | 確認観点                                                           | 提出ダイアログの「今回見てほしい点」と、情報タブ・通知の「観点」が同じ入力欄を指す                                                     |
| 13   | 変更の説明             | 変更点 1 件（`packages/application/src/usecases/submissions.ts:449`）<br>変更した点 1 件（`apps/web/src/features/upload/SubmitDialog.tsx:575`）                                                                                                                                                                                                                            | 変更点                                                             | 通知は「変更点の記載なし」、提出ダイアログは「変更した点とその理由」                                                                   |
| 14   | ユーザー               | ユーザー 22 件（`apps/web/src/routes/_app/admin.tsx:118`）<br>ユーザ（長音なし） 2 件（`apps/web/src/features/team/TeamsAdmin.tsx:302`）<br>委員 4 件（`apps/web/src/routes/_app/admin.tsx:165`）                                                                                                                                                                          | ユーザー                                                           | 「ユーザ」は委員会の担当 DB の列名をそのまま出した 2 件だけ。「委員」は通常の制作物を見られる範囲の言い方                              |
| 15   | 右の補助パネル         | 引き出し 8 件（`apps/web/src/features/editor/Editor.tsx:1647`）<br>補助ペイン 4 件（`apps/web/src/features/writing/WriteEditor.tsx:529`）                                                                                                                                                                                                                                  | サイドパネル                                                       | 制作物の画面と文章エディタで同じ部品に別の名前が付いている                                                                             |
| 16   | 表記の統一機能         | 表記ルール 18 件（`apps/web/src/routes/_app.tsx:195`）<br>表記統一 6 件（`apps/web/src/features/notation/CategoryPicker.tsx:26`）                                                                                                                                                                                                                                          | 表記ルール                                                         | 「統一表記」は正しい表記を指す別の語なので残す                                                                                         |
| 17   | 通知                   | 通知 30 件（`apps/web/src/routes/_app.tsx:308`）<br>知らせ 3 件（`apps/web/src/features/notifications/NotificationPrompt.tsx:85`）                                                                                                                                                                                                                                         | 通知                                                               | 名詞の「知らせ」と動詞の「知らせます」                                                                                                 |
| 18   | ファイルの読み込み     | 読み込み 50 件（`apps/web/src/routes/_app/admin.tsx:168`）<br>取得 6 件（`apps/web/src/features/editor/Editor.tsx:1242`）                                                                                                                                                                                                                                                  | 読み込み                                                           | 版のファイルを開く処理が「取得しています」と「読み込めませんでした」で別の語                                                           |
| 19   | ファイルとして出す操作 | 書き出す 26 件（`apps/web/src/routes/_app/admin.tsx:91`）<br>ダウンロード 15 件（`apps/web/src/features/annotation/VideoViewer.tsx:370`）<br>〜で保存（ZIP） 1 件（`apps/web/src/features/social/PostReview.tsx:354`）                                                                                                                                                     | 生成して出すものは「書き出す」、既にあるファイルは「ダウンロード」 | 文章エディタの「HTML でダウンロード」は生成物なので「書き出す」側。SNS の「ZIP で保存」も同様                                          |
| 20   | 取りやめる操作         | キャンセル 39 件（`apps/web/src/routes/_app/admin.tsx:336`）<br>中止（操作の取りやめ） 4 件（`apps/web/src/features/notation/AiBackground.tsx:57`）<br>やめる 4 件（`apps/web/src/features/annotation/VideoViewer.tsx:522`）<br>取りやめ 1 件（`apps/web/src/lib/errors.ts:26`）                                                                                           | キャンセル                                                         | W-05 の決定どおり。制作物の状態名「中止」は別物なので残す                                                                              |
| 21   | ファイルを選ぶボタン   | 選ぶ 3 件（`apps/web/src/features/notation/ImportDialog.tsx:141`）<br>選択 2 件（`apps/web/src/features/upload/SubmitDialog.tsx:517`）                                                                                                                                                                                                                                     | 選択                                                               | 同じ「ファイルを選ぶ」ボタンが画面ごとに別の語                                                                                         |
| 22   | 数と単位の空白（人）   | 数＋空白＋人 24 件（`apps/web/src/routes/_app/check.tsx:59`）<br>数＋人（空白なし） 3 件（`apps/web/src/features/work/ApproversCell.tsx:32`）                                                                                                                                                                                                                              | 数＋空白＋人                                                       | W-21 の方針どおり。ApproversCell の 3 件を直す                                                                                         |
| 23   | 数と単位の空白（容量） | 数＋空白＋MB/KB 2 件（`apps/web/src/features/notation/ImportDialog.tsx:73`）<br>数＋MB/KB（空白なし） 3 件（`apps/web/src/features/team/TeamsAdmin.tsx:418`）                                                                                                                                                                                                              | 数＋空白＋MB/KB                                                    | W-21 の方針どおり                                                                                                                      |
| 24   | 区切りの記号           | ・（受付中・締切、受付中・校了版など） 1 件（`apps/web/src/features/editor/VersionsTab.tsx:95`）<br>·（間の点） 2 件（`apps/web/src/features/editor/Editor.tsx:1737`）                                                                                                                                                                                                     | ・                                                                 | Editor.tsx の 2 件を直す。PostPreview.tsx:862 の「· 1分」は Instagram の画面の模倣なので残す                                           |
| 25   | 「ほか」               | ほか 15 件（`apps/web/src/features/account/AvatarPickerDialog.tsx:471`）<br>他 4 件（`apps/web/src/features/social/PostEditor.tsx:413`）<br>その他 12 件（`apps/web/src/features/notifications/NotificationPrefsSetting.tsx:16`）                                                                                                                                          | ほか（並べる語の後）、その他（名詞）                               | 「他の人」「他のユーザー」の言い方は「ほかの人」にそろえる（公用文の表記）                                                             |
| 26   | Web の書き方           | Web 4 件（`apps/web/src/features/annotation/VideoViewer.tsx:369`）<br>web 2 件（`packages/domain/src/work/metadata.ts:72`）                                                                                                                                                                                                                                                | Web                                                                | 「web原稿」「webデザイン」は委員会の制作物 DB のカテゴリ名。直すなら DB と同時                                                         |
| 27   | 動画と映像             | 動画 8 件（`apps/web/src/features/annotation/VideoViewer.tsx:369`）<br>映像 3 件（`apps/web/src/features/editor/Editor.tsx:1621`）                                                                                                                                                                                                                                         | 動画（媒体）、映像（大ジャンル）                                   | 大ジャンルの「映像」は委員会の DB の項目名。画面の文では「動画」にそろえる                                                             |
| 28   | 新しく作る操作         | 作る 11 件（`apps/web/src/routes/_app.tsx:266`）<br>追加 17 件（`apps/web/src/routes/_app/notation.tsx:301`）<br>登録 10 件（`apps/web/src/routes/_app/works/index.tsx:175`）                                                                                                                                                                                              | 一覧に足すものは「追加」、制作物は「登録」                         | 和語の「作る」は別表のとおり「作成」に直す案がある                                                                                     |

### 同じ語が別の物を指す例

ゆれではないが、読み手が取り違えやすい語である。

| 語             | 指すもの                                                                                   | 場所                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 確認済み       | コメントの採否（制作者が見た）、専門確認の完了、提出ファイルの検証済みの三つに使う         | `apps/web/src/lib/labels.ts:34`<br>`apps/web/src/features/upload/SubmitDialog.tsx:728`          |
| 担当・担当者   | 「担当」は局の下の組織、「担当者」は人を指す。「担当者と担当を照合しています」は両方が並ぶ | `apps/web/src/features/work/ImportWorksDialog.tsx:223`                                          |
| アカウント     | 自分のアカウントのメニューと、投稿先の SNS アカウントの両方に使う                          | `apps/web/src/routes/_app.tsx:285`<br>`apps/web/src/features/social/ProfilesAdmin.tsx:155`      |
| 情報           | 制作物の引き出しのタブ名と、コメントの重大度の最下位に使う                                 | `apps/web/src/features/editor/Editor.tsx:1654`<br>`apps/web/src/lib/labels.ts:30`               |
| ピン・ピン留め | 「ピン」はコメントの位置の印、「ピン留め」は制作物を一覧の上に留める操作                   | `apps/web/src/features/editor/Editor.tsx:136`<br>`apps/web/src/routes/_app/works/index.tsx:186` |
| 校了           | 制作物の状態名、校了を宣言する操作、校了した版のどれにも使う                               | `apps/web/src/lib/labels.ts:6`<br>`apps/web/src/features/compare/CrossWorkPicker.tsx:161`       |

## 和語に開いている語と置き換え案

画面の語と案内文のうち、和語やひらがなの言い回しで、カタカナ語か漢語が普通の UI の語であるものを選んだ。案内文は書き換えず、核になる名詞や動詞だけを対象にした。件数は `UI_STRINGS.md` の `path:行` の数で、場所は最初の一件である。置き換え案はオーナーの承認待ちで、アプリのコードは変えていない。

確度は次の意味である。高は、標準の語が明確で、画面の中にすでに漢語やカタカナ語の同じ語がある。中は、直してよいが対になる語や周りの文言と一緒に直す必要がある。低は、好みの範囲か、W の決定を見直すことになる。

| 現在の語                                       | 件数と場所                                                              | 置き換え案                                             | 理由                                                                                                       | 確度 |
| ---------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ---- |
| 引き出し                                       | 8 件（`apps/web/src/features/editor/Editor.tsx:1647`）                  | サイドパネル                                           | 和語の比喩で、文章エディタでは「補助ペイン」と呼び名が割れている。UI の標準語はカタカナの「パネル」        | 高   |
| 絞り込み・絞る                                 | 9 件（`apps/web/src/routes/_app/notation.tsx:227`）                     | フィルター                                             | UI の標準語。「並べ替え」とセットで使われる一覧の操作                                                      | 高   |
| 比べる・比べる版                               | 20 件（`apps/web/src/features/compare/CompareButton.tsx:93`）           | 比較                                                   | 同じ画面に「比較中」「比較する添付」があり、動詞だけ和語になっている                                       | 高   |
| やめる                                         | 4 件（`apps/web/src/features/annotation/VideoViewer.tsx:522`）          | 終了（全画面・比較）、解除（同期）                     | 「比較を終了」「全画面を終了」「同期を解除」と漢語の操作名にできる                                         | 高   |
| 作る                                           | 11 件（`apps/web/src/routes/_app.tsx:266`）                             | 作成                                                   | 「投稿を作成」「グループを作成」。画面内の他のボタンは「追加」「登録」で漢語                               | 高   |
| 変える                                         | 10 件（`apps/web/src/routes/_app.tsx:297`）                             | 変更                                                   | 「アバターを変更」「（変更）」。同じ画面に「変更」が使われている                                           | 高   |
| 確かめる                                       | 16 件（`apps/web/src/features/annotation/PdfViewer.tsx:159`）           | 確認                                                   | 案内文の動詞。「確認」「確認箇所」「確認する」と画面の他の語が漢語                                         | 高   |
| 知らせ・知らせる                               | 3 件（`apps/web/src/features/notifications/NotificationPrompt.tsx:85`） | 通知                                                   | 通知機能の語が「通知」と「知らせ」に割れている                                                             | 高   |
| まとめて                                       | 4 件（`apps/web/src/features/editor/InfoTab.tsx:744`）                  | 一括                                                   | 「CSV で一括登録」と同じ意味で語が割れている                                                               | 高   |
| ここにファイルを置く                           | 1 件（`apps/web/src/features/upload/SubmitDialog.tsx:514`）             | ここにファイルをドロップ                               | ドラッグ操作の標準語はカタカナの「ドロップ」                                                               | 高   |
| 外部で話した結論                               | 1 件（`apps/web/src/features/editor/Editor.tsx:1165`）                  | 外部で議論した結論                                     | 直下の項目名が「外部での議論の結果」で漢語の「議論」を使っている                                           | 高   |
| 締切                                           | 16 件（`apps/web/src/routes/_app/check.tsx:160`）                       | 期限                                                   | 訓読みの語。画面の「期限超過」「期限接近」「校正期限」と漢語の「期限」に割れている。納期は残す             | 中   |
| 見てほしい点・観点                             | 5 件（`apps/web/src/features/editor/VersionsTab.tsx:105`）              | 確認観点                                               | 「今回見てほしい点」は和語の言い回し。「観点」と合わせて「確認観点」にできる                               | 中   |
| 取り込み・取り込む                             | 39 件（`apps/web/src/routes/_app/notation.tsx:108`）                    | インポート                                             | 書き出しと対にして、取り込みを「インポート」にする案。取り込み自体は自然な語で、変えるなら書き出しとセット | 中   |
| 書き出し・書き出す                             | 26 件（`apps/web/src/routes/_app/admin.tsx:91`）                        | エクスポート                                           | 取り込みと対。「雛形を書き出す」は「テンプレートをエクスポート」になる                                     | 中   |
| 雛形                                           | 5 件（`apps/web/src/routes/_app/admin.tsx:91`）                         | テンプレート                                           | 熟字訓の和語。同種のカタカナ語が標準                                                                       | 中   |
| ピン留め                                       | 6 件（`apps/web/src/routes/_app/works/index.tsx:186`）                  | 固定                                                   | カタカナと和語の混種語。漢語の「固定」で足りる                                                             | 中   |
| 外す・外した                                   | 17 件（`apps/web/src/features/annotation/VideoViewer.tsx:568`）         | 削除（添付・タグ・リンク）、解除（担当者・範囲・ピン） | W-06 で「剥奪／付与」を「外す／追加」にした経緯がある。新しい方針では漢語の「削除」「解除」に戻せる        | 中   |
| 書いてください                                 | 14 件（`apps/web/src/features/writing/EditorMismatch.tsx:25`）          | 入力してください                                       | 入力欄の案内は「入力」が標準。CSV の列名を書く案内は「記入」でもよい                                       | 中   |
| 新しく書く・文章を書く・続きを書く             | 8 件（`apps/web/src/routes/_app.tsx:261`）                              | 新規作成、文章を作成、編集を再開                       | ナビの入口に出る語。他の入口は「版を提出」「制作物」で漢語                                                 | 中   |
| やること                                       | 1 件（`apps/web/src/routes/_app.tsx:216`）                              | タスク                                                 | ナビのバッジの読み上げ。ひらがなの言い方をカタカナ語にする                                                 | 中   |
| あなたの番                                     | 1 件（`apps/web/src/routes/_app/make.tsx:145`）                         | 要対応                                                 | 制作の一覧のグループ名。状態を表す漢語にできる                                                             | 中   |
| 1 件ずつ登録                                   | 1 件（`apps/web/src/routes/_app/admin.tsx:134`）                        | 個別登録                                               | 「CSV で一括登録」の対にできる                                                                             | 中   |
| 所属する人                                     | 11 件（`apps/web/src/routes/_app/admin.tsx:165`）                       | 所属ユーザー                                           | 「人」は和語。画面の他の場所は「ユーザー」「グループ」で語がそろう                                         | 中   |
| 見られる・見られない                           | 8 件（`apps/web/src/routes/_app/admin.tsx:165`）                        | 閲覧できる・閲覧できない                               | 権限の名前は「閲覧」。説明文だけ和語になっている                                                           | 中   |
| 送る・送りました・送れません                   | 6 件（`apps/web/src/features/notation/AiAssist.tsx:115`）               | 送信                                                   | 「送信する」「送信の記録」が同じ画面にある                                                                 | 中   |
| 加える                                         | 2 件（`apps/web/src/features/editor/InfoTab.tsx:744`）                  | 追加                                                   | ボタンは「追加」で、説明文だけ「加えます」                                                                 | 中   |
| 取りやめている                                 | 1 件（`apps/web/src/lib/errors.ts:26`）                                 | 中止している                                           | エラー文の語。操作名は「中止」「キャンセル」                                                               | 中   |
| あとで                                         | 2 件（`apps/web/src/features/editor/LeaveReviewPrompt.tsx:71`）         | キャンセル（または「後で」）                           | ひらがなの副詞。他のダイアログの取りやめは「キャンセル」                                                   | 中   |
| おまかせ                                       | 1 件（`apps/web/src/features/account/AvatarPickerDialog.tsx:177`）      | ランダム                                               | アバターの自動選択。カタカナ語が標準                                                                       | 中   |
| 下書き                                         | 17 件（`apps/web/src/routes/_app/make.tsx:112`）                        | ドラフト                                               | 和語。ただし制作の一覧のタブ名として定着しており、変更の効果は小さい                                       | 中   |
| 持ち越し・持ち越す                             | 17 件（`apps/web/src/features/editor/Editor.tsx:1608`）                 | 繰越                                                   | W-06 で「持越・引き継ぐ」から統一した語。新方針では熟語の「繰越」にできる。決定済みなので見直しになる      | 低   |
| 割り当て・割り当てる                           | 14 件（`apps/web/src/routes/_app/check.tsx:169`）                       | 割当（またはアサイン）                                 | W-06 で「割当」から統一した語。新方針では熟語の「割当」に戻せる。決定済みなので見直しになる                | 低   |
| 並べ替え                                       | 3 件（`apps/web/src/routes/_app/works/index.tsx:253`）                  | ソート                                                 | 和語だが表計算でも標準の語。優先度は低い                                                                   | 低   |
| 選ぶ・選び直す                                 | 32 件（`apps/web/src/features/annotation/FigmaEmbedViewer.tsx:111`）    | 選択、再選択                                           | ボタンの一部は既に「選択」。案内文の「選ぶ」まで変える必要はない                                           | 低   |
| 〜し直す                                       | 8 件（`apps/web/src/features/annotation/VideoViewer.tsx:370`）          | 再〜（再読み込み・再サインイン・再提出）               | エラー文に多い言い回し。「もう一度」が自然な場面もあるので個別に判断する                                   | 低   |
| 他の人・別の人                                 | 6 件（`apps/web/src/features/social/PostEditor.tsx:413`）               | 他のユーザー                                           | 共同編集の案内。「人」は和語                                                                               | 低   |
| 見る・続ける（一覧のボタン）                   | 5 件（`apps/web/src/routes/_app/check.tsx:52`）                         | 表示、再開                                             | 一覧の補助ボタン。主ボタンは「確認する」「校正する」で漢語                                                 | 低   |
| 届く                                           | 3 件（`apps/web/src/features/notifications/PushSetting.tsx:34`）        | 通知される                                             | 通知の題名「表記ルールの提案が届きました」など                                                             | 低   |
| リアクションの名前（見ました・ひらめき・好き） | 3 件（`apps/web/src/ui/Reactions.tsx:25`）                              | 確認、アイデア、いいね                                 | 絵文字ボタンの読み上げ名。ほかの語は短い一般語のまま                                                       | 低   |

対象にしなかった語。開く、閉じる、戻る、保存、削除、元に戻す、やり直す、見つかりません、読み込んでいます。いずれも日本語の製品で自然な UI の語で、標準の漢語がないか、すでに標準である。

## 数

- 画面の文字列: 2689 件、2421 行（`UI_STRINGS.md`）
- 用語（重複を除く）: 366 語。12 区分で、状態は対象別に 9 枚に分けたので表は 20 枚。内訳は 画面と入口 31、役割 13、制作物と版 44、状態 › 制作物 5、状態 › 版 7、状態 › 校正の割り当て 6、状態 › コメント 8、状態 › 専門確認と校了 5、状態 › 提出 6、状態 › 通知 2、状態 › 表記ルール 8、状態 › 期限・比較・文章の保存 6、操作 54、コメントと校正 38、通知 29、SNS 27、文章 25、表記ルール 23、管理と権限 16、エラーと案内 20
- ゆれの組: 28 組（このほか同じ語が別の物を指す例 6 語）
- 置き換え案: 40 件（確度 高 11、中 20、低 9）
