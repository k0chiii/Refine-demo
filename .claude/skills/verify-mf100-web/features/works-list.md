# 制作物一覧のフィルター

制作物一覧（`/works`）のフィルター（状態・主管担当・制作担当・制作者・校了者・大ジャンル・ピン留め）は URL に残り、人ごと・端末ごとに覚えられる。下部ナビ・レールの「制作物」とエディタの「制作物一覧へ戻る」は、最後に使ったフィルターで一覧を開く。「フィルターを解除」で URL からも覚え書きからも消える。

## Sub-features

- `works-filter-keep` 状態・担当で絞ってから制作物を開く・ほかの入口へ移る → 戻っても同じフィルター。
- `works-filter-person` 制作者・校了者（1 人ずつ）で絞る。ほかの条件とは AND。
- `works-filter-clear` フィルターを解除する（並べ替えは残る）。

## How to get to it (user POV)

- 下部ナビ・レールの「制作物」。一覧の上のチップ（状態・担当・制作者・校了者・大ジャンル）と「フィルターを解除」。
- 制作者・校了者のチップはダイアログでユーザーを選ぶ（ほかの画面と同じユーザー選択）。

## Driving it with Playwright

Preconditions:

- シードのまま（制作者は全件 `mock-nogiku-creator`、主管が校了者に入るのは EVE 企画ポスターだけ）。

- **残る.** `app.worksLifecycleChip("進行中")` を押す → 行を開く → `app.backToWorksList()`。URL に `lifecycle=active`、チップが選択中。ナビは `app.navTo("/make")` → `app.navTo("/works")`。
- **人で絞る.** `app.filterWorksByPerson("approver", <主管の名前>)`。行が 1 件。
- **解除.** `app.clearWorksFilter()`。URL から条件が消え、`navTo` で戻っても全件。
- **証拠.** `pnpm exec playwright test works-list --trace on`（spec: `works-list`）。

## Gotchas

- 覚え書きは localStorage（人ごとの鍵）。Playwright はテストごとに新しいコンテキストなので、前のテストの覚え書きは残らない。
- `app.go("/works")` は「引数の無い明示のリンク」なので、覚え書きではなく空のフィルターで開く（覚え書きも空になる）。覚え書きを確かめるときはナビか戻るで移る。
- スマホ幅ではチップの行が横にスクロールする。「フィルターを解除」と並べ替えは行の先頭。
