# 種類ごとの紙面

制作物の種類（媒体）ごとに、提出した版を開くとその種類の紙面（画像・動画・文章・SNS 投稿のプレビュー・Web のライブ表示・Figma）が出て、その上の位置にコメントを付けられる。

## Sub-features

- `kind-image` 画像の版。なぞった範囲にコメント。
- `kind-video` 動画の版。止めた時点にコメント（`c`）。
- `kind-document` 文章エディタで書いた版。選んだ文字にコメント。
- `kind-sns` 投稿の編集で作った版。プレビューの画像の範囲にコメント。
- `kind-web` サイトの URL の版。ライブ表示の要素を長押ししてコメント。
- `kind-figma` フレームの URL の版。取り込んだ画像の範囲と、埋め込みのフレームにコメント。

## How to get to it (user POV)

- 制作物を開き「最初の版を提出」（画像・動画・Web・Figma）、「文章を書く」（文章）、「投稿を作る」（SNS）から版を出す。出した版がそのまま開く。

## Driving it with Playwright

Preconditions:

- 画像・動画・Web・Figma・SNS はシードの制作物（`POSTER`・`PROMO_VIDEO`・`SITE`・`FIGMA_SCREENS`・`INSTAGRAM`）。
- 文章はシードに無いので、`scenarios.changeMediaType(app, LONG_TITLE, "文章")` で媒体を選び直してから書く。

- **紙面.** 画像は `app.imageReady()`、動画は `app.videoReady()`、文章は `.rich-viewer__page .doc`、SNS は `.sp-figure`、Web は `.wlive__marks`、Figma は `.origin-bar` と `.figma-embed__iframe`。
- **コメント.** 件数（`app.threads()`）と紙面の印（`[data-anchor]`・`.vtl__mark`・`.text-anchor`・`.sp-mark--rect`・`.anchor-pin`）。
- **証拠.** `npx playwright test kind- --trace on`。

## Gotchas

- `app.confirmRevision` は既定で PDF の描き終わりを待つ。PDF でない種類は待ち方を渡す。
- Web のライブ表示の長押しは iframe の中でポインタの出来事を送る（Playwright のマウスは届かない）。
- SNS・文章の提出は項目の数が決まらないので `app.allVerified()` で待つ。
