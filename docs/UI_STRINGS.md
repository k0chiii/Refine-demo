# 画面の文字列の一覧

このファイルは `node scripts/ui-strings.mjs` が作る。手で編集しない。古いかどうかは `node scripts/ui-strings.mjs --check` で確かめる。

合計 2766 件（同じファイルの同じ文字列をまとめて 2484 行）。

画面に出うる日本語の文字列だけを拾う。コメント・テスト・デモのシード・ログ・比較や検索に使うだけの文字列は含めない。`${…}` は実行時に値が入る場所。場所の `path:行` が複数あるときは、同じファイルの複数の行に同じ文字列がある。

## 画面 routes/_app.tsx

21 件（17 行）

| 文字列 | 場所 |
| --- | --- |
| `制作` | apps/web/src/routes/_app.tsx:190 |
| `校正` | apps/web/src/routes/_app.tsx:191 |
| `制作物` | apps/web/src/routes/_app.tsx:192 |
| `表記ルール` | apps/web/src/routes/_app.tsx:196 |
| `管理` | apps/web/src/routes/_app.tsx:197 |
| `${it.label}（やること ${checkTodo} 件）` | apps/web/src/routes/_app.tsx:217 |
| `版を提出` | apps/web/src/routes/_app.tsx:266 |
| `新しく書く` | apps/web/src/routes/_app.tsx:267 |
| `作成` | apps/web/src/routes/_app.tsx:272,273,278,461 |
| `アカウント: ${me.name}` | apps/web/src/routes/_app.tsx:291 |
| `アバターを変更` | apps/web/src/routes/_app.tsx:303 |
| `通知の設定` | apps/web/src/routes/_app.tsx:314 |
| `アプリとしてインストール` | apps/web/src/routes/_app.tsx:332 |
| `サインアウト` | apps/web/src/routes/_app.tsx:339 |
| `主要ナビゲーション` | apps/web/src/routes/_app.tsx:363,486 |
| `メニューを閉じる` | apps/web/src/routes/_app.tsx:368 |
| `メニューを開く` | apps/web/src/routes/_app.tsx:368 |

## 画面 routes/_app/admin.tsx

46 件（38 行）

| 文字列 | 場所 |
| --- | --- |
| `雛形を書き出す` | apps/web/src/routes/_app/admin.tsx:91 |
| `集計を書き出す` | apps/web/src/routes/_app/admin.tsx:93 |
| `管理` | apps/web/src/routes/_app/admin.tsx:97,109 |
| `管理画面はシステム管理者だけが使えます` | apps/web/src/routes/_app/admin.tsx:102 |
| `制作物` | apps/web/src/routes/_app/admin.tsx:115 |
| `担当` | apps/web/src/routes/_app/admin.tsx:116 |
| `グループ` | apps/web/src/routes/_app/admin.tsx:117 |
| `ユーザー` | apps/web/src/routes/_app/admin.tsx:118,222 |
| `SNS アカウント` | apps/web/src/routes/_app/admin.tsx:119 |
| `監査ログ` | apps/web/src/routes/_app/admin.tsx:120,285 |
| `CSV で一括登録` | apps/web/src/routes/_app/admin.tsx:131 |
| `1 件ずつ登録` | apps/web/src/routes/_app/admin.tsx:134 |
| `書き出し` | apps/web/src/routes/_app/admin.tsx:139,140,150 |
| `制作物ごとに、個人へ閲覧・校正・編集・管理の権限を付けます。通常の制作物は委員なら誰でも見られるので、閲覧の権限が要るのは非公開・取扱注意の制作物だけです（関係者と担当の所属する人には自動で付きます）` | apps/web/src/routes/_app/admin.tsx:165 |
| `制作物を読み込んでいます` | apps/web/src/routes/_app/admin.tsx:168 |
| `制作物がありません` | apps/web/src/routes/_app/admin.tsx:170 |
| `制作物ごとの閲覧権限` | apps/web/src/routes/_app/admin.tsx:172 |
| `非公開` | apps/web/src/routes/_app/admin.tsx:189,190 |
| `個人の許可 ${w.activeGrantCount}` | apps/web/src/routes/_app/admin.tsx:196 |
| `名前・メールで検索` | apps/web/src/routes/_app/admin.tsx:212 |
| `ユーザー検索` | apps/web/src/routes/_app/admin.tsx:213 |
| `ユーザーを読み込んでいます` | apps/web/src/routes/_app/admin.tsx:218 |
| `一致するユーザーはいません` | apps/web/src/routes/_app/admin.tsx:220 |
| `・${u.generation} 代` | apps/web/src/routes/_app/admin.tsx:233 |
| `・システム管理者` | apps/web/src/routes/_app/admin.tsx:234 |
| `${u.name} の代を設定` | apps/web/src/routes/_app/admin.tsx:238 |
| `システム管理者` | apps/web/src/routes/_app/admin.tsx:250 |
| `${u.name} をシステム管理者にする` | apps/web/src/routes/_app/admin.tsx:255 |
| `直近 100 件の操作` | apps/web/src/routes/_app/admin.tsx:278 |
| `監査ログを読み込んでいます` | apps/web/src/routes/_app/admin.tsx:281 |
| `操作の記録はありません` | apps/web/src/routes/_app/admin.tsx:283 |
| `閉じる` | apps/web/src/routes/_app/admin.tsx:310,315,320 |
| `閲覧権限: ${aclFor?.title}` | apps/web/src/routes/_app/admin.tsx:311 |
| `${genFor?.name} の代` | apps/web/src/routes/_app/admin.tsx:321 |
| `代` | apps/web/src/routes/_app/admin.tsx:323 |
| `例: 100。空にすると消します` | apps/web/src/routes/_app/admin.tsx:323 |
| `キャンセル` | apps/web/src/routes/_app/admin.tsx:336 |
| `保存` | apps/web/src/routes/_app/admin.tsx:343 |

## 画面 routes/_app/check.tsx

28 件（24 行）

| 文字列 | 場所 |
| --- | --- |
| `校正する` | apps/web/src/routes/_app/check.tsx:45 |
| `確認する` | apps/web/src/routes/_app/check.tsx:46 |
| `校了する` | apps/web/src/routes/_app/check.tsx:47 |
| `見る` | apps/web/src/routes/_app/check.tsx:52 |
| `続ける` | apps/web/src/routes/_app/check.tsx:52 |
| `専門確認` | apps/web/src/routes/_app/check.tsx:58 |
| `校了・${p.done}/${p.total} 人が宣言済み` | apps/web/src/routes/_app/check.tsx:59 |
| `校了` | apps/web/src/routes/_app/check.tsx:59 |
| `校正` | apps/web/src/routes/_app/check.tsx:61,123,132 |
| `校正者 ${p.done}/${p.total} 完了` | apps/web/src/routes/_app/check.tsx:62 |
| `未解決のコメント ${item.count}` | apps/web/src/routes/_app/check.tsx:63 |
| `未着手` | apps/web/src/routes/_app/check.tsx:69 |
| `確認中` | apps/web/src/routes/_app/check.tsx:69 |
| `完了` | apps/web/src/routes/_app/check.tsx:69 |
| `未着手の校正はありません` | apps/web/src/routes/_app/check.tsx:71 |
| `確認中の校正はありません` | apps/web/src/routes/_app/check.tsx:72 |
| `完了した校正はありません` | apps/web/src/routes/_app/check.tsx:73 |
| `校正を読み込んでいます` | apps/web/src/routes/_app/check.tsx:124 |
| `校正の表示` | apps/web/src/routes/_app/check.tsx:134 |
| `確認中 ${groups.doing.length} 件` | apps/web/src/routes/_app/check.tsx:148 |
| `校正（${…}）` | apps/web/src/routes/_app/check.tsx:153 |
| `校正の締切` | apps/web/src/routes/_app/check.tsx:160,176 |
| `割り当てる` | apps/web/src/routes/_app/check.tsx:169,177 |
| `校正者がいません` | apps/web/src/routes/_app/check.tsx:176 |

## 画面 routes/_app/feedback/$threadId.tsx

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `読み込んでいます` | apps/web/src/routes/_app/feedback/$threadId.tsx:17 |

## 画面 routes/_app/index.tsx

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `読み込んでいます` | apps/web/src/routes/_app/index.tsx:33 |

## 画面 routes/_app/make.tsx

38 件（31 行）

| 文字列 | 場所 |
| --- | --- |
| `対応する` | apps/web/src/routes/_app/make.tsx:33 |
| `版を提出` | apps/web/src/routes/_app/make.tsx:34 |
| `見る` | apps/web/src/routes/_app/make.tsx:35,207,275 |
| `制作の表示` | apps/web/src/routes/_app/make.tsx:107 |
| `進行中` | apps/web/src/routes/_app/make.tsx:112 |
| `下書き` | apps/web/src/routes/_app/make.tsx:113,231 |
| `校了済み` | apps/web/src/routes/_app/make.tsx:114,267 |
| `校正者が未割り当て` | apps/web/src/routes/_app/make.tsx:122 |
| `校正 ${r.reviewersDone}/${r.reviewersTotal} 人完了` | apps/web/src/routes/_app/make.tsx:124 |
| `専門確認 ${r.checksPending}` | apps/web/src/routes/_app/make.tsx:125 |
| `校了 ${r.approvalDeclared}/${r.approvalQuorum}` | apps/web/src/routes/_app/make.tsx:126 |
| `制作を読み込んでいます` | apps/web/src/routes/_app/make.tsx:132 |
| `進行中の制作物はありません` | apps/web/src/routes/_app/make.tsx:140 |
| `あなたの番` | apps/web/src/routes/_app/make.tsx:146 |
| `未対応のコメント ${x.toRespond}` | apps/web/src/routes/_app/make.tsx:156 |
| `校正の締切` | apps/web/src/routes/_app/make.tsx:157,188 |
| `まだ版がありません` | apps/web/src/routes/_app/make.tsx:161 |
| `${…}は受付終了` | apps/web/src/routes/_app/make.tsx:162 |
| `この版` | apps/web/src/routes/_app/make.tsx:162 |
| `納期` | apps/web/src/routes/_app/make.tsx:163,189,240 |
| `校正中` | apps/web/src/routes/_app/make.tsx:179 |
| `自分宛てのコメント` | apps/web/src/routes/_app/make.tsx:200 |
| `下書きを読み込んでいます` | apps/web/src/routes/_app/make.tsx:218 |
| `下書きはありません` | apps/web/src/routes/_app/make.tsx:223 |
| `新しく書く` | apps/web/src/routes/_app/make.tsx:226 |
| `${…}・下書き「${…}」・${…} 文字` | apps/web/src/routes/_app/make.tsx:238 |
| `無題` | apps/web/src/routes/_app/make.tsx:238 |
| `続きを書く` | apps/web/src/routes/_app/make.tsx:242 |
| `校了済みを読み込んでいます` | apps/web/src/routes/_app/make.tsx:258 |
| `校了した制作物はありません` | apps/web/src/routes/_app/make.tsx:263 |
| `制作` | apps/web/src/routes/_app/make.tsx:286 |

## 画面 routes/_app/notation.tsx

38 件（27 行）

| 文字列 | 場所 |
| --- | --- |
| `表記ルール` | apps/web/src/routes/_app/notation.tsx:81,142 |
| `表記ルールを読み込んでいます` | apps/web/src/routes/_app/notation.tsx:86 |
| `取り込み（CSV・JSON）` | apps/web/src/routes/_app/notation.tsx:108 |
| `表示中のルールを CSV で書き出す` | apps/web/src/routes/_app/notation.tsx:115 |
| `JSON で書き出す（完全）` | apps/web/src/routes/_app/notation.tsx:120 |
| `ルール` | apps/web/src/routes/_app/notation.tsx:147,266,301,329 |
| `提案` | apps/web/src/routes/_app/notation.tsx:148 |
| `カテゴリ` | apps/web/src/routes/_app/notation.tsx:149,225 |
| `試す` | apps/web/src/routes/_app/notation.tsx:150 |
| `表記・ID・説明で検索` | apps/web/src/routes/_app/notation.tsx:173 |
| `ルールを検索` | apps/web/src/routes/_app/notation.tsx:174 |
| `追加` | apps/web/src/routes/_app/notation.tsx:186 |
| `追加を提案` | apps/web/src/routes/_app/notation.tsx:186 |
| `取り込み・書き出し` | apps/web/src/routes/_app/notation.tsx:193,194,203,209 |
| `カテゴリのフィルター` | apps/web/src/routes/_app/notation.tsx:227 |
| `すべてのカテゴリ` | apps/web/src/routes/_app/notation.tsx:231 |
| `フィルター` | apps/web/src/routes/_app/notation.tsx:239 |
| `MF100 に適用` | apps/web/src/routes/_app/notation.tsx:241 |
| `無効も表示` | apps/web/src/routes/_app/notation.tsx:244 |
| `${rules.length} 件` | apps/web/src/routes/_app/notation.tsx:247 |
| `「${text}」に一致するルールはありません` | apps/web/src/routes/_app/notation.tsx:259,263 |
| `ルールがありません` | apps/web/src/routes/_app/notation.tsx:259,263 |
| `無効` | apps/web/src/routes/_app/notation.tsx:289 |
| `ルールの詳細` | apps/web/src/routes/_app/notation.tsx:298 |
| `ルールを追加` | apps/web/src/routes/_app/notation.tsx:301,329 |
| `詳細を閉じる` | apps/web/src/routes/_app/notation.tsx:304 |
| `閉じる` | apps/web/src/routes/_app/notation.tsx:325 |

## 画面 routes/_app/revisions/$revisionId.tsx

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `版を読み込んでいます` | apps/web/src/routes/_app/revisions/$revisionId.tsx:14 |

## 画面 routes/_app/works/index.tsx

41 件（36 行）

| 文字列 | 場所 |
| --- | --- |
| `校正の締切順` | apps/web/src/routes/_app/works/index.tsx:41 |
| `納期順` | apps/web/src/routes/_app/works/index.tsx:42 |
| `題名順` | apps/web/src/routes/_app/works/index.tsx:43 |
| `状態順` | apps/web/src/routes/_app/works/index.tsx:44 |
| `主管担当順` | apps/web/src/routes/_app/works/index.tsx:45 |
| `制作担当順` | apps/web/src/routes/_app/works/index.tsx:46 |
| `主管担当` | apps/web/src/routes/_app/works/index.tsx:48 |
| `制作担当` | apps/web/src/routes/_app/works/index.tsx:48 |
| `制作者` | apps/web/src/routes/_app/works/index.tsx:50 |
| `校了者` | apps/web/src/routes/_app/works/index.tsx:50 |
| `制作物` | apps/web/src/routes/_app/works/index.tsx:177 |
| `制作物を登録` | apps/web/src/routes/_app/works/index.tsx:181,182 |
| `ピン留めのフィルター` | apps/web/src/routes/_app/works/index.tsx:192 |
| `ピン留め` | apps/web/src/routes/_app/works/index.tsx:198 |
| `状態のフィルター` | apps/web/src/routes/_app/works/index.tsx:202 |
| `担当のフィルター` | apps/web/src/routes/_app/works/index.tsx:216 |
| `大ジャンル` | apps/web/src/routes/_app/works/index.tsx:240,244 |
| `大ジャンルのフィルター: ${…}（変更）` | apps/web/src/routes/_app/works/index.tsx:241 |
| `指定なし` | apps/web/src/routes/_app/works/index.tsx:241,351,394 |
| `指定しない` | apps/web/src/routes/_app/works/index.tsx:249,356 |
| `フィルターを解除` | apps/web/src/routes/_app/works/index.tsx:271 |
| `並べ替え: ${…}（変更）` | apps/web/src/routes/_app/works/index.tsx:279 |
| `並べ替え` | apps/web/src/routes/_app/works/index.tsx:282 |
| `制作物を読み込んでいます` | apps/web/src/routes/_app/works/index.tsx:296 |
| `「${q}」に一致する制作物はありません` | apps/web/src/routes/_app/works/index.tsx:300 |
| `条件に合う制作物はありません` | apps/web/src/routes/_app/works/index.tsx:302 |
| `制作物がありません。「制作物を登録」から登録できます。` | apps/web/src/routes/_app/works/index.tsx:304 |
| `制作物がありません` | apps/web/src/routes/_app/works/index.tsx:305 |
| `主管` | apps/web/src/routes/_app/works/index.tsx:345 |
| `制作` | apps/web/src/routes/_app/works/index.tsx:345 |
| `${…}のフィルター: ${…}（変更）` | apps/web/src/routes/_app/works/index.tsx:351 |
| `${t.name}（局全体）` | apps/web/src/routes/_app/works/index.tsx:361 |
| `${label}でフィルター: ${…}（変更）` | apps/web/src/routes/_app/works/index.tsx:394 |
| `閉じる` | apps/web/src/routes/_app/works/index.tsx:408 |
| `${label}でフィルター` | apps/web/src/routes/_app/works/index.tsx:411 |
| `選択を解除` | apps/web/src/routes/_app/works/index.tsx:434 |

## 画面 routes/_app/write.tsx

9 件（9 行）

| 文字列 | 場所 |
| --- | --- |
| `・納期 ${…}` | apps/web/src/routes/_app/write.tsx:31 |
| `新しく書く` | apps/web/src/routes/_app/write.tsx:34 |
| `制作物を選んでください` | apps/web/src/routes/_app/write.tsx:35 |
| `書ける制作物を読み込んでいます` | apps/web/src/routes/_app/write.tsx:37 |
| `いま書ける担当の制作物はありません。制作者・主管担当になっている進行中の制作物がここに出ます。` | apps/web/src/routes/_app/write.tsx:41 |
| `書ける制作物` | apps/web/src/routes/_app/write.tsx:44 |
| `下書き「${…}」・${…} 文字・${…}${…}` | apps/web/src/routes/_app/write.tsx:61 |
| `無題` | apps/web/src/routes/_app/write.tsx:61 |
| `まだ下書きはありません` | apps/web/src/routes/_app/write.tsx:62 |

## 画面 routes/signin.tsx

11 件（11 行）

| 文字列 | 場所 |
| --- | --- |
| `さつき かんり（システム管理者）` | apps/web/src/routes/signin.tsx:18 |
| `さつき しゅかん（制作統括）` | apps/web/src/routes/signin.tsx:19 |
| `さつき めい（制作者）` | apps/web/src/routes/signin.tsx:20 |
| `ほんごう こうせい（校正者）` | apps/web/src/routes/signin.tsx:21 |
| `こまば こうりょう（校了者）` | apps/web/src/routes/signin.tsx:22 |
| `校正システム` | apps/web/src/routes/signin.tsx:55 |
| `Nogiku でサインイン` | apps/web/src/routes/signin.tsx:59 |
| `モックのユーザーでサインイン` | apps/web/src/routes/signin.tsx:63 |
| `役割` | apps/web/src/routes/signin.tsx:65 |
| `任意の sub（省略可）` | apps/web/src/routes/signin.tsx:74 |
| `モックでサインイン` | apps/web/src/routes/signin.tsx:82 |

## features/account

15 件（15 行）

| 文字列 | 場所 |
| --- | --- |
| `アバターを保存しました` | apps/web/src/features/account/AvatarPickerDialog.tsx:131 |
| `アバターを既定（メールアドレスから決まる絵）に戻しました` | apps/web/src/features/account/AvatarPickerDialog.tsx:136 |
| `閉じる` | apps/web/src/features/account/AvatarPickerDialog.tsx:155 |
| `アバターを変更` | apps/web/src/features/account/AvatarPickerDialog.tsx:158 |
| `アバターの部品を読み込んでいます` | apps/web/src/features/account/AvatarPickerDialog.tsx:161 |
| `${me.name} のアバターのプレビュー` | apps/web/src/features/account/AvatarPickerDialog.tsx:171 |
| `おまかせ` | apps/web/src/features/account/AvatarPickerDialog.tsx:177 |
| `元に戻す` | apps/web/src/features/account/AvatarPickerDialog.tsx:185 |
| `変更する部位` | apps/web/src/features/account/AvatarPickerDialog.tsx:190 |
| `色` | apps/web/src/features/account/AvatarPickerDialog.tsx:193 |
| `既定に戻す` | apps/web/src/features/account/AvatarPickerDialog.tsx:214 |
| `キャンセル` | apps/web/src/features/account/AvatarPickerDialog.tsx:219 |
| `保存する` | apps/web/src/features/account/AvatarPickerDialog.tsx:222 |
| `${label}をほかの色にする` | apps/web/src/features/account/AvatarPickerDialog.tsx:471 |
| `ほかの色` | apps/web/src/features/account/AvatarPickerDialog.tsx:474 |

## features/annotation

71 件（69 行）

| 文字列 | 場所 |
| --- | --- |
| `コメント ${t.index}` | apps/web/src/features/annotation/AnchorOverlay.tsx:33 |
| `コメントの位置` | apps/web/src/features/annotation/AnchorOverlay.tsx:289 |
| `フレーム ${…}` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:47 |
| `Figma のリンクがありません` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:87 |
| `Figma の埋め込みは今のファイルの内容で、位置は取れません。コメントは「このフレームについて」として付きます。 位置を指すには Figma から取り込んだ画像（添付）の上でコメントしてください。Figma のサインインを求められることがあります` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:95 |
| `Figma の表示の操作` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:100 |
| `フレーム` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:103 |
| `フレームを選ぶ` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:111 |
| `このフレームにコメント` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:147 |
| `Figma で開く` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:152 |
| `Figma の埋め込み: ${…}` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:158 |
| `このフレームへのコメント ${here.length} 件（右の一覧）。Figma 側のコメントはここには出ません` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:170 |
| `ビューアを読み込んでいます` | apps/web/src/features/annotation/lazyViewers.tsx:68 |
| `リンク（新しいタブ）: ${l.url}` | apps/web/src/features/annotation/PdfLinks.tsx:141 |
| `${target} ページへ移動` | apps/web/src/features/annotation/PdfLinks.tsx:153 |
| `ページ内のリンク` | apps/web/src/features/annotation/PdfLinks.tsx:153 |
| `PDF を読み込めませんでした。ファイルが壊れていないか確認してください。` | apps/web/src/features/annotation/PdfViewer.tsx:159 |
| `PDF の ${n} ページ目` | apps/web/src/features/annotation/PdfViewer.tsx:415 |
| `校正対象の文章` | apps/web/src/features/annotation/RichTextViewer.tsx:82 |
| `校正対象の文章（Shift＋矢印キーで範囲を選んでコメント）` | apps/web/src/features/annotation/TextViewer.tsx:248 |
| `選んだ文字にコメント` | apps/web/src/features/annotation/touchSelection.tsx:51 |
| `このファイルを閲覧する権限がありません` | apps/web/src/features/annotation/useArtifactBlob.ts:82 |
| `この動画はブラウザで再生できない形式です（ProRes の .mov など）。MP4（H.264）か WebM で出し直すか、ダウンロードして確認してください` | apps/web/src/features/annotation/VideoViewer.tsx:369 |
| `ダウンロード` | apps/web/src/features/annotation/VideoViewer.tsx:372 |
| `${label}の再生と校正（Space で再生・停止、← → で 1 コマ、I・O で範囲、C でコメント）` | apps/web/src/features/annotation/VideoViewer.tsx:383 |
| `一時停止（Space）` | apps/web/src/features/annotation/VideoViewer.tsx:451 |
| `再生（Space）` | apps/web/src/features/annotation/VideoViewer.tsx:451 |
| `5 秒戻る（J）` | apps/web/src/features/annotation/VideoViewer.tsx:459 |
| `1 コマ戻る（←）` | apps/web/src/features/annotation/VideoViewer.tsx:464 |
| `1 コマ進む（→）` | apps/web/src/features/annotation/VideoViewer.tsx:467 |
| `5 秒進む（L）` | apps/web/src/features/annotation/VideoViewer.tsx:472 |
| `選んだ範囲を繰り返す` | apps/web/src/features/annotation/VideoViewer.tsx:482 |
| `繰り返し再生` | apps/web/src/features/annotation/VideoViewer.tsx:482 |
| `再生の速さ ${rate} 倍（変更）` | apps/web/src/features/annotation/VideoViewer.tsx:492 |
| `再生の速さ` | apps/web/src/features/annotation/VideoViewer.tsx:498 |
| `${s} 倍` | apps/web/src/features/annotation/VideoViewer.tsx:508 |
| `音を出す（M）` | apps/web/src/features/annotation/VideoViewer.tsx:514 |
| `消音（M）` | apps/web/src/features/annotation/VideoViewer.tsx:514 |
| `全画面を終了（F）` | apps/web/src/features/annotation/VideoViewer.tsx:522 |
| `全画面（F）` | apps/web/src/features/annotation/VideoViewer.tsx:522 |
| `コメントの時点・範囲` | apps/web/src/features/annotation/VideoViewer.tsx:529 |
| `この時点にコメント（C）` | apps/web/src/features/annotation/VideoViewer.tsx:533 |
| `この時点にコメント` | apps/web/src/features/annotation/VideoViewer.tsx:537 |
| `範囲` | apps/web/src/features/annotation/VideoViewer.tsx:540 |
| `範囲の始めをここにする（I）` | apps/web/src/features/annotation/VideoViewer.tsx:544 |
| `ここから` | apps/web/src/features/annotation/VideoViewer.tsx:548 |
| `範囲の終わりをここにする（O）` | apps/web/src/features/annotation/VideoViewer.tsx:553 |
| `ここまで` | apps/web/src/features/annotation/VideoViewer.tsx:557 |
| `${…} から。終わりの位置で「ここまで」（O）` | apps/web/src/features/annotation/VideoViewer.tsx:562 |
| `範囲を外す` | apps/web/src/features/annotation/VideoViewer.tsx:568 |
| `ドラッグで範囲を選ぶ` | apps/web/src/features/annotation/VideoViewer.tsx:723 |
| `範囲の始め` | apps/web/src/features/annotation/VideoViewer.tsx:780 |
| `範囲の終わり` | apps/web/src/features/annotation/VideoViewer.tsx:780 |
| `なぞって範囲を選ぶ` | apps/web/src/features/annotation/VideoViewer.tsx:801 |
| `再生位置` | apps/web/src/features/annotation/VideoViewer.tsx:810 |
| `タブレット` | apps/web/src/features/annotation/WebLiveViewer.tsx:60 |
| `ライブ表示: ${label}（${spec.label}、${sizeText}）` | apps/web/src/features/annotation/WebLiveViewer.tsx:374 |
| `新しいタブで開く` | apps/web/src/features/annotation/WebLiveViewer.tsx:379,513,514 |
| `サイトを読み込んでいます` | apps/web/src/features/annotation/WebLiveViewer.tsx:422 |
| `ライブ表示は今のサイトの内容です。この版の内容はこの版の添付（スクリーンショット・画像）で確認してください。サイト側のコメントは同期されません` | apps/web/src/features/annotation/WebLiveViewer.tsx:433 |
| `ライブ表示の操作` | apps/web/src/features/annotation/WebLiveViewer.tsx:435 |
| `端末 ${spec.label}（変更）` | apps/web/src/features/annotation/WebLiveViewer.tsx:439 |
| `端末` | apps/web/src/features/annotation/WebLiveViewer.tsx:450 |
| `幅（px）` | apps/web/src/features/annotation/WebLiveViewer.tsx:479 |
| `縦向きにする` | apps/web/src/features/annotation/WebLiveViewer.tsx:496 |
| `横向きにする` | apps/web/src/features/annotation/WebLiveViewer.tsx:496 |
| `再読み込み` | apps/web/src/features/annotation/WebLiveViewer.tsx:505 |
| `このサイトはここに表示できません` | apps/web/src/features/annotation/WebLiveViewer.tsx:524 |
| `サイトが埋め込みを拒否している（X-Frame-Options・CSP の frame-ancestors）か、校正システムのブリッジ（bridge.js）が置かれていません。 委員会のサイトなら Web 担当にブリッジの設置を頼んでください。それまでは、この版に添付したスクリーンショットの上でコメントしてください` | apps/web/src/features/annotation/WebLiveViewer.tsx:526 |

## features/compare

75 件（63 行）

| 文字列 | 場所 |
| --- | --- |
| `比較（比較中）` | apps/web/src/features/compare/CompareButton.tsx:93 |
| `比較` | apps/web/src/features/compare/CompareButton.tsx:93,125 |
| `何と比較しますか` | apps/web/src/features/compare/CompareButton.tsx:130 |
| `比較中` | apps/web/src/features/compare/CompareButton.tsx:134 |
| `比較を終了` | apps/web/src/features/compare/CompareButton.tsx:137,191 |
| `比較中: ${target}` | apps/web/src/features/compare/CompareButton.tsx:138 |
| `この制作物の版` | apps/web/src/features/compare/CompareButton.tsx:144,148,196,200 |
| `ほかの版はありません` | apps/web/src/features/compare/CompareButton.tsx:146,198 |
| `ほかの制作物` | apps/web/src/features/compare/CompareButton.tsx:163,164,211 |
| `制作物を探して比較` | apps/web/src/features/compare/CompareButton.tsx:167 |
| `制作物を検索して、その版を選びます` | apps/web/src/features/compare/CompareButton.tsx:168 |
| `制作物を探して比較…` | apps/web/src/features/compare/CompareButton.tsx:214 |
| `別の制作物と比較` | apps/web/src/features/compare/CrossWorkPicker.tsx:70 |
| `閉じる` | apps/web/src/features/compare/CrossWorkPicker.tsx:76 |
| `制作物を探す` | apps/web/src/features/compare/CrossWorkPicker.tsx:91 |
| `比較する制作物を探す` | apps/web/src/features/compare/CrossWorkPicker.tsx:92 |
| `あなたが見られる制作物から選びます。選んだ制作物の版が左、いま開いている版が右に並びます。` | apps/web/src/features/compare/CrossWorkPicker.tsx:98 |
| `制作物を読み込んでいます` | apps/web/src/features/compare/CrossWorkPicker.tsx:101 |
| `「${text}」に合う制作物はありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:104 |
| `比較できる制作物はありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:104 |
| `比較する制作物` | apps/web/src/features/compare/CrossWorkPicker.tsx:107 |
| `最新 ${w.latestRevisionLabel}` | apps/web/src/features/compare/CrossWorkPicker.tsx:124 |
| `まだ版がありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:125 |
| `比較する版を選びます（最新の版が選ばれています）` | apps/web/src/features/compare/CrossWorkPicker.tsx:139 |
| `版を読み込んでいます` | apps/web/src/features/compare/CrossWorkPicker.tsx:142 |
| `この制作物にはまだ版がありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:144 |
| `比較する版` | apps/web/src/features/compare/CrossWorkPicker.tsx:146 |
| `最新` | apps/web/src/features/compare/CrossWorkPicker.tsx:159 |
| `校了版` | apps/web/src/features/compare/CrossWorkPicker.tsx:161 |
| `キャンセル` | apps/web/src/features/compare/CrossWorkPicker.tsx:180 |
| `制作物を選び直す` | apps/web/src/features/compare/CrossWorkPicker.tsx:186 |
| `比較` | apps/web/src/features/compare/CrossWorkPicker.tsx:199 |
| `${leftLabel}（左）` | apps/web/src/features/compare/ImageSwipe.tsx:24 |
| `${rightLabel}（右）` | apps/web/src/features/compare/ImageSwipe.tsx:27 |
| `境目の位置` | apps/web/src/features/compare/ImageSwipe.tsx:40 |
| `高` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `中` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `低` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `閉じる` | apps/web/src/features/compare/PageMappingDialog.tsx:70 |
| `ページの対応` | apps/web/src/features/compare/PageMappingDialog.tsx:71 |
| `${rightLabel} の各ページに、${leftLabel} のどのページが対応するかを選びます。自動の推定（文字と縮小画像の類似度）を直すと、同じ版の組で次回も使われます。` | apps/web/src/features/compare/PageMappingDialog.tsx:74 |
| `${rightLabel} ${r} ページ` | apps/web/src/features/compare/PageMappingDialog.tsx:83 |
| `自動: ${auto.left} ページ（信頼度 ${…}）` | apps/web/src/features/compare/PageMappingDialog.tsx:86 |
| `自動: 対応なし` | apps/web/src/features/compare/PageMappingDialog.tsx:87 |
| `${leftLabel}のページ` | apps/web/src/features/compare/PageMappingDialog.tsx:90 |
| `対応なし（追加ページ）` | apps/web/src/features/compare/PageMappingDialog.tsx:95 |
| `${l} ページ` | apps/web/src/features/compare/PageMappingDialog.tsx:98 |
| `${leftLabel} の ${…} ページは新版に対応なし（削除）として扱います` | apps/web/src/features/compare/PageMappingDialog.tsx:109 |
| `同じページを 2 回選んでいます` | apps/web/src/features/compare/PageMappingDialog.tsx:112 |
| `自動の対応に戻す` | apps/web/src/features/compare/PageMappingDialog.tsx:116 |
| `キャンセル` | apps/web/src/features/compare/PageMappingDialog.tsx:122 |
| `保存` | apps/web/src/features/compare/PageMappingDialog.tsx:129 |
| `新版 ${pos.page} ページは旧版に対応するページがありません（追加）。同期を止めています` | apps/web/src/features/compare/useCompareSession.tsx:159 |
| `旧版 ${pos.page} ページは新版に対応するページがありません（削除）。同期を止めています` | apps/web/src/features/compare/useCompareSession.tsx:160 |
| `新版に対応するページなし（削除）` | apps/web/src/features/compare/useCompareSession.tsx:248 |
| `旧版に対応するページなし（追加）` | apps/web/src/features/compare/useCompareSession.tsx:249 |
| `${…} ${otherPage} ページへ移動` | apps/web/src/features/compare/useCompareSession.tsx:251 |
| `新版` | apps/web/src/features/compare/useCompareSession.tsx:251,253,255 |
| `旧版` | apps/web/src/features/compare/useCompareSession.tsx:251,253,255 |
| `${…} ${otherPage} ページ（手動）` | apps/web/src/features/compare/useCompareSession.tsx:253 |
| `${…} ${otherPage} ページ（推定・${…}）` | apps/web/src/features/compare/useCompareSession.tsx:255 |
| `中` | apps/web/src/features/compare/useCompareSession.tsx:255 |
| `低` | apps/web/src/features/compare/useCompareSession.tsx:255 |

## features/editor

318 件（259 行）

| 文字列 | 場所 |
| --- | --- |
| `校正を完了` | apps/web/src/features/editor/CompleteReviewButton.tsx:38,41 |
| `閉じる` | apps/web/src/features/editor/CompleteReviewButton.tsx:40 |
| `メッセージ（任意）` | apps/web/src/features/editor/CompleteReviewButton.tsx:44 |
| `制作者・主管の「情報」に表示します。${SHORT_NOTE_MAX} 文字まで` | apps/web/src/features/editor/CompleteReviewButton.tsx:45 |
| `キャンセル` | apps/web/src/features/editor/CompleteReviewButton.tsx:58 |
| `完了する` | apps/web/src/features/editor/CompleteReviewButton.tsx:65 |
| `紙面上` | apps/web/src/features/editor/Editor.tsx:87 |
| `サイドパネル` | apps/web/src/features/editor/Editor.tsx:88,814,1373,1384 |
| `投稿プレビュー` | apps/web/src/features/editor/Editor.tsx:318 |
| `外部:` | apps/web/src/features/editor/Editor.tsx:319 |
| `SNS 投稿` | apps/web/src/features/editor/Editor.tsx:427 |
| `${…} の範囲` | apps/web/src/features/editor/Editor.tsx:438 |
| `${…} の時点` | apps/web/src/features/editor/Editor.tsx:439 |
| `${draft.page} ページの` | apps/web/src/features/editor/Editor.tsx:449 |
| `画像の` | apps/web/src/features/editor/Editor.tsx:449 |
| `範囲` | apps/web/src/features/editor/Editor.tsx:449 |
| `ピン` | apps/web/src/features/editor/Editor.tsx:449 |
| `表記ルールに提案` | apps/web/src/features/editor/Editor.tsx:483 |
| `制作物を読み込んでいます` | apps/web/src/features/editor/Editor.tsx:583,994 |
| `まだ版がありません${…}` | apps/web/src/features/editor/Editor.tsx:588 |
| `最初の版を提出` | apps/web/src/features/editor/Editor.tsx:592 |
| `版を読み込んでいます` | apps/web/src/features/editor/Editor.tsx:602 |
| `添付がありません` | apps/web/src/features/editor/Editor.tsx:603 |
| `ファイルを取得しています` | apps/web/src/features/editor/Editor.tsx:609 |
| `比較する添付がありません` | apps/web/src/features/editor/Editor.tsx:654 |
| `比較する版のファイルを取得しています` | apps/web/src/features/editor/Editor.tsx:657 |
| `位置なしでコメント` | apps/web/src/features/editor/Editor.tsx:724 |
| `コメントのフィルター` | apps/web/src/features/editor/Editor.tsx:727 |
| `人のコメント` | apps/web/src/features/editor/Editor.tsx:734 |
| `自動校正 ${botCount}` | apps/web/src/features/editor/Editor.tsx:741 |
| `解決済み ${resolvedCount}` | apps/web/src/features/editor/Editor.tsx:747 |
| `前版の未解決コメント` | apps/web/src/features/editor/Editor.tsx:760 |
| `前版の未解決コメント ${carryCandidates.length}` | apps/web/src/features/editor/Editor.tsx:761 |
| `この版へ持ち越す` | apps/web/src/features/editor/Editor.tsx:775 |
| `版を提出するとコメントできます` | apps/web/src/features/editor/Editor.tsx:783 |
| `止めた位置で「この時点にコメント」、タイムラインの上の段をなぞると範囲、映像の上をドラッグすると画面の位置にコメントできます` | apps/web/src/features/editor/Editor.tsx:788 |
| `ライブ表示を「コメント」に切り替え、サイトの要素を押すとその要素にコメントできます` | apps/web/src/features/editor/Editor.tsx:790 |
| `「このフレームにコメント」で、表示中のフレームについてコメントできます（位置を指すには取り込んだ画像の上で）` | apps/web/src/features/editor/Editor.tsx:792 |
| `ファイルの上で長押しして、そのままなぞると範囲、離すとその場にコメントできます` | apps/web/src/features/editor/Editor.tsx:794 |
| `ファイルの上でドラッグすると、その場にコメントできます` | apps/web/src/features/editor/Editor.tsx:795 |
| `コメントはありません` | apps/web/src/features/editor/Editor.tsx:796 |
| `コメント` | apps/web/src/features/editor/Editor.tsx:819 |
| `版` | apps/web/src/features/editor/Editor.tsx:820,868,1342 |
| `情報` | apps/web/src/features/editor/Editor.tsx:821,869,1350 |
| `コメント（${openCount}）` | apps/web/src/features/editor/Editor.tsx:867,1334 |
| `コメントの入力位置` | apps/web/src/features/editor/Editor.tsx:884,886 |
| `制作物一覧へ戻る` | apps/web/src/features/editor/Editor.tsx:907 |
| `受付中・${…}` | apps/web/src/features/editor/Editor.tsx:922 |
| `受付終了（${…}）` | apps/web/src/features/editor/Editor.tsx:924 |
| `・校了版` | apps/web/src/features/editor/Editor.tsx:926 |
| `校正完了` | apps/web/src/features/editor/Editor.tsx:960 |
| `添付` | apps/web/src/features/editor/Editor.tsx:969,1266 |
| `コメントの新しい位置を紙面で選んでください` | apps/web/src/features/editor/Editor.tsx:1000 |
| `キャンセル` | apps/web/src/features/editor/Editor.tsx:1007 |
| `旧版` | apps/web/src/features/editor/Editor.tsx:1021,1429 |
| `新版` | apps/web/src/features/editor/Editor.tsx:1022,1430 |
| `コメントできます` | apps/web/src/features/editor/Editor.tsx:1038 |
| `ビューアの操作` | apps/web/src/features/editor/Editor.tsx:1055 |
| `ページ送り` | apps/web/src/features/editor/Editor.tsx:1070 |
| `前のページ` | apps/web/src/features/editor/Editor.tsx:1073 |
| `次のページ` | apps/web/src/features/editor/Editor.tsx:1081 |
| `表示倍率 ${…}%（押すと拡大・縮小）` | apps/web/src/features/editor/Editor.tsx:1099 |
| `拡大・縮小` | apps/web/src/features/editor/Editor.tsx:1105 |
| `縮小` | apps/web/src/features/editor/Editor.tsx:1108,1248 |
| `表示倍率 ${…}%（押すと幅に合わせる）` | apps/web/src/features/editor/Editor.tsx:1120 |
| `幅に合わせる` | apps/web/src/features/editor/Editor.tsx:1122,1252 |
| `拡大` | apps/web/src/features/editor/Editor.tsx:1128,1244 |
| `コメントを表示する` | apps/web/src/features/editor/Editor.tsx:1142,1143 |
| `コメントを隠す` | apps/web/src/features/editor/Editor.tsx:1142,1143 |
| `コメントの表示` | apps/web/src/features/editor/Editor.tsx:1157,1158,1285 |
| `スクロール同期を解除` | apps/web/src/features/editor/Editor.tsx:1170 |
| `スクロールを同期する` | apps/web/src/features/editor/Editor.tsx:1170 |
| `文章の差分を隠す` | apps/web/src/features/editor/Editor.tsx:1184 |
| `文章の差分を表示` | apps/web/src/features/editor/Editor.tsx:1184 |
| `ページの対応を確認・修正` | apps/web/src/features/editor/Editor.tsx:1195 |
| `左右に並べる` | apps/web/src/features/editor/Editor.tsx:1204 |
| `重ねて比較` | apps/web/src/features/editor/Editor.tsx:1204 |
| `添付を切り替え` | apps/web/src/features/editor/Editor.tsx:1221 |
| `サイドパネルの操作` | apps/web/src/features/editor/Editor.tsx:1235,1331 |
| `別の制作物「${otherWork}」の版と比較しています` | apps/web/src/features/editor/Editor.tsx:1449 |
| `ページの対応を解析中…` | apps/web/src/features/editor/Editor.tsx:1451 |
| `ページの対応を解析できませんでした（同じページ番号で並べています）` | apps/web/src/features/editor/Editor.tsx:1453 |
| `ページ対応: 旧 ${cmp.pdf.leftCount} → 新 ${cmp.pdf.rightCount}` | apps/web/src/features/editor/Editor.tsx:1463 |
| `追加 ${inserted}` | apps/web/src/features/editor/Editor.tsx:1464 |
| `削除 ${deleted}` | apps/web/src/features/editor/Editor.tsx:1465 |
| `移動 ${moved}` | apps/web/src/features/editor/Editor.tsx:1466 |
| `要確認 ${low}` | apps/web/src/features/editor/Editor.tsx:1467 |
| `手動の対応あり` | apps/web/src/features/editor/Editor.tsx:1468 |
| `文章の差分: 追加 ${s.inserted}・削除 ${s.deleted}・変更 ${s.changed}${…}` | apps/web/src/features/editor/Editor.tsx:1477 |
| `・移動 ${s.moved}` | apps/web/src/features/editor/Editor.tsx:1477 |
| `この組み合わせは左右に並べて表示します（自動の対応・差分はありません）` | apps/web/src/features/editor/Editor.tsx:1480 |
| `制作物一覧へ戻る` | apps/web/src/features/editor/EditorPending.tsx:37 |
| `制作物を読み込んでいます` | apps/web/src/features/editor/EditorPending.tsx:53 |
| `サイドパネルの操作` | apps/web/src/features/editor/EditorPending.tsx:60 |
| `コメント` | apps/web/src/features/editor/EditorPending.tsx:66 |
| `版` | apps/web/src/features/editor/EditorPending.tsx:68 |
| `情報` | apps/web/src/features/editor/EditorPending.tsx:69 |
| `校了を宣言しました（${done.declared}/${done.quorum} 人）` | apps/web/src/features/editor/InfoTab.tsx:130 |
| `（不明な担当）` | apps/web/src/features/editor/InfoTab.tsx:179 |
| `（不明なユーザー）` | apps/web/src/features/editor/InfoTab.tsx:181,557,673,821 |
| `基本` | apps/web/src/features/editor/InfoTab.tsx:188 |
| `制作物名` | apps/web/src/features/editor/InfoTab.tsx:190 |
| `目的・用途` | apps/web/src/features/editor/InfoTab.tsx:191 |
| `未入力` | apps/web/src/features/editor/InfoTab.tsx:191 |
| `大ジャンル` | apps/web/src/features/editor/InfoTab.tsx:192 |
| `小ジャンル` | apps/web/src/features/editor/InfoTab.tsx:193 |
| `区分 / 媒体` | apps/web/src/features/editor/InfoTab.tsx:194 |
| `タグ` | apps/web/src/features/editor/InfoTab.tsx:195 |
| `観点` | apps/web/src/features/editor/InfoTab.tsx:197 |
| `制作物 ID` | apps/web/src/features/editor/InfoTab.tsx:199 |
| `なし` | apps/web/src/features/editor/InfoTab.tsx:199,233,292 |
| `機密` | apps/web/src/features/editor/InfoTab.tsx:200 |
| `非公開・取扱注意` | apps/web/src/features/editor/InfoTab.tsx:200 |
| `担当と人` | apps/web/src/features/editor/InfoTab.tsx:204 |
| `担当（主管担当）` | apps/web/src/features/editor/InfoTab.tsx:206 |
| `制作担当` | apps/web/src/features/editor/InfoTab.tsx:207 |
| `関係担当` | apps/web/src/features/editor/InfoTab.tsx:208 |
| `制作者` | apps/web/src/features/editor/InfoTab.tsx:209 |
| `校了者` | apps/web/src/features/editor/InfoTab.tsx:210 |
| `主管` | apps/web/src/features/editor/InfoTab.tsx:211 |
| `関係者` | apps/web/src/features/editor/InfoTab.tsx:212 |
| `日程と入稿` | apps/web/src/features/editor/InfoTab.tsx:216 |
| `納期` | apps/web/src/features/editor/InfoTab.tsx:218 |
| `入稿日・投稿日・印刷日` | apps/web/src/features/editor/InfoTab.tsx:220 |
| `入稿の有無` | apps/web/src/features/editor/InfoTab.tsx:228 |
| `あり` | apps/web/src/features/editor/InfoTab.tsx:232,292 |
| `印刷する部数/枚数/個数` | apps/web/src/features/editor/InfoTab.tsx:236 |
| `サイズ・尺` | apps/web/src/features/editor/InfoTab.tsx:239 |
| `制作日数` | apps/web/src/features/editor/InfoTab.tsx:240 |
| `${w.productionDays} 日` | apps/web/src/features/editor/InfoTab.tsx:240 |
| `アカウント` | apps/web/src/features/editor/InfoTab.tsx:248 |
| `未設定` | apps/web/src/features/editor/InfoTab.tsx:251 |
| `現在の版の申告` | apps/web/src/features/editor/InfoTab.tsx:283,284 |
| `${revision.revision.label} の提出前の確認: ${…} / ${…} 項目を確認済み` | apps/web/src/features/editor/InfoTab.tsx:299 |
| `この版へのリアクション` | apps/web/src/features/editor/InfoTab.tsx:309,311 |
| `校了を宣言` | apps/web/src/features/editor/InfoTab.tsx:333,604 |
| `宣言済み` | apps/web/src/features/editor/InfoTab.tsx:338,819 |
| `校了 ${approval.declaredCount}/${approval.quorum} 人` | apps/web/src/features/editor/InfoTab.tsx:343 |
| `理由付きで再開` | apps/web/src/features/editor/InfoTab.tsx:348 |
| `校正者を割り当てる` | apps/web/src/features/editor/InfoTab.tsx:353 |
| `編集` | apps/web/src/features/editor/InfoTab.tsx:358 |
| `校正者` | apps/web/src/features/editor/InfoTab.tsx:374,376,782 |
| `校正完了 ${reviewersDone} / ${reviewers.length}` | apps/web/src/features/editor/InfoTab.tsx:381 |
| `専門確認` | apps/web/src/features/editor/InfoTab.tsx:414 |
| `専門確認${…}` | apps/web/src/features/editor/InfoTab.tsx:416 |
| `未完了 ${pendingChecks}` | apps/web/src/features/editor/InfoTab.tsx:419 |
| `すべて完了` | apps/web/src/features/editor/InfoTab.tsx:419 |
| `追加` | apps/web/src/features/editor/InfoTab.tsx:428,527 |
| `担当未指定` | apps/web/src/features/editor/InfoTab.tsx:445 |
| `免除` | apps/web/src/features/editor/InfoTab.tsx:447 |
| `確認` | apps/web/src/features/editor/InfoTab.tsx:447 |
| `確認を完了` | apps/web/src/features/editor/InfoTab.tsx:459 |
| `免除する` | apps/web/src/features/editor/InfoTab.tsx:467 |
| `免除の理由` | apps/web/src/features/editor/InfoTab.tsx:476 |
| `監査の記録に残ります` | apps/web/src/features/editor/InfoTab.tsx:476 |
| `キャンセル` | apps/web/src/features/editor/InfoTab.tsx:485,520,687,717,742,763,791 |
| `免除を記録` | apps/web/src/features/editor/InfoTab.tsx:492 |
| `確認の種別` | apps/web/src/features/editor/InfoTab.tsx:499 |
| `担当者（任意）` | apps/web/src/features/editor/InfoTab.tsx:512 |
| `独立確認` | apps/web/src/features/editor/InfoTab.tsx:536,538 |
| `確認済み` | apps/web/src/features/editor/InfoTab.tsx:540 |
| `未確認` | apps/web/src/features/editor/InfoTab.tsx:540 |
| `独立確認をする` | apps/web/src/features/editor/InfoTab.tsx:546,701 |
| `制作者本人が校了するため、制作者・校了者以外の人（主管・校正者など）が${…}確認した記録が要ります。` | apps/web/src/features/editor/InfoTab.tsx:551 |
| `${confirmationTarget.label}を` | apps/web/src/features/editor/InfoTab.tsx:552 |
| `最新の版を` | apps/web/src/features/editor/InfoTab.tsx:552 |
| `あなたの確認は記録されていますが、いまは有効ではありません（職責・閲覧権限が変わったため）。` | apps/web/src/features/editor/InfoTab.tsx:564 |
| `校了履歴` | apps/web/src/features/editor/InfoTab.tsx:571,572 |
| `例外理由: ${a.exceptionReason}` | apps/web/src/features/editor/InfoTab.tsx:583 |
| `理由: ${a.reason}` | apps/web/src/features/editor/InfoTab.tsx:585 |
| `メッセージ: ${a.note}` | apps/web/src/features/editor/InfoTab.tsx:586 |
| `閲覧権限` | apps/web/src/features/editor/InfoTab.tsx:594,595 |
| `閉じる` | apps/web/src/features/editor/InfoTab.tsx:603,700,729,754,775 |
| `対象版:` | apps/web/src/features/editor/InfoTab.tsx:607,704 |
| `。宣言者:` | apps/web/src/features/editor/InfoTab.tsx:607 |
| `（通常版がありません）` | apps/web/src/features/editor/InfoTab.tsx:607,704 |
| `校了者 ${…} 人中 ${approval.quorum} 人で校了・宣言済み ${approval.declaredCount} 人${…}` | apps/web/src/features/editor/InfoTab.tsx:612 |
| `・あなたの宣言で校了` | apps/web/src/features/editor/InfoTab.tsx:613 |
| `未完了の専門確認: ${…}。完了または免除されるまで、理由なしの校了はできません。` | apps/web/src/features/editor/InfoTab.tsx:619 |
| `未対応の指摘が ${blocking} 件あります。理由なしでは校了できません。` | apps/web/src/features/editor/InfoTab.tsx:626 |
| `自動判定で指摘から除外 ${…} 件` | apps/web/src/features/editor/InfoTab.tsx:632 |
| `自動校正のコメントが ${candidate.openBotCount} 件、まだ確認されていません。校了はできますが、件数とメモが校了の記録に残ります。` | apps/web/src/features/editor/InfoTab.tsx:639 |
| `自動校正についてのメモ（任意）` | apps/web/src/features/editor/InfoTab.tsx:643 |
| `例外校了の理由` | apps/web/src/features/editor/InfoTab.tsx:649 |
| `未解決のコメントや専門確認を残して校了するときだけ書きます` | apps/web/src/features/editor/InfoTab.tsx:650 |
| `メッセージ（任意）` | apps/web/src/features/editor/InfoTab.tsx:658 |
| `校了履歴と通知に表示します。例外校了の理由にはなりません。${SHORT_NOTE_MAX} 文字まで` | apps/web/src/features/editor/InfoTab.tsx:659 |
| `独立確認済み` | apps/web/src/features/editor/InfoTab.tsx:672 |
| `制作者本人が校了するため、制作者・校了者以外の人（主管・校正者など）がこの版の独立確認をするまで校了できません。確認する人は、サイドパネル「情報」の「独立確認をする」から記録します。` | apps/web/src/features/editor/InfoTab.tsx:679 |
| `校了を確定する` | apps/web/src/features/editor/InfoTab.tsx:694 |
| `校了を宣言する` | apps/web/src/features/editor/InfoTab.tsx:694 |
| `。制作者・校了者とは別の立場で、この版の内容を確認したことを記録します。記録はあなたの名前で残り、校了の証跡になります。` | apps/web/src/features/editor/InfoTab.tsx:705 |
| `確認のメモ（任意）` | apps/web/src/features/editor/InfoTab.tsx:707 |
| `確認した範囲など。500 文字まで` | apps/web/src/features/editor/InfoTab.tsx:707 |
| `確認したことを記録` | apps/web/src/features/editor/InfoTab.tsx:724 |
| `校了を解除して再開` | apps/web/src/features/editor/InfoTab.tsx:730 |
| `再開理由` | apps/web/src/features/editor/InfoTab.tsx:732 |
| `再開する` | apps/web/src/features/editor/InfoTab.tsx:749 |
| `この制作物を中止しますか？` | apps/web/src/features/editor/InfoTab.tsx:755 |
| `中止すると、版の提出・校正・校了ができなくなります。中止は取り消せません。` | apps/web/src/features/editor/InfoTab.tsx:758 |
| `中止する` | apps/web/src/features/editor/InfoTab.tsx:770 |
| `校正者を割り当て` | apps/web/src/features/editor/InfoTab.tsx:776 |
| `対象: ${…}` | apps/web/src/features/editor/InfoTab.tsx:779 |
| `グループを選ぶと、所属する人を一括で加えます` | apps/web/src/features/editor/InfoTab.tsx:783 |
| `割り当てる` | apps/web/src/features/editor/InfoTab.tsx:798 |
| `未宣言` | apps/web/src/features/editor/InfoTab.tsx:819 |
| `${…} 人中 ${approval.quorum} 人で校了（${approval.declaredCount} 人が宣言済み）` | apps/web/src/features/editor/InfoTab.tsx:826 |
| `閉じる` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:60 |
| `校正を完了しますか？` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:64 |
| `あとで` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:71 |
| `完了する` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:78 |
| `サイドパネル` | apps/web/src/features/editor/PaneHandle.tsx:29 |
| `${label}を開く` | apps/web/src/features/editor/PaneHandle.tsx:58 |
| `${label}の幅を変更（Enter で折りたたむ）` | apps/web/src/features/editor/PaneHandle.tsx:58 |
| `この版のファイル` | apps/web/src/features/editor/RevisionFiles.tsx:43,44,45 |
| `・紙面に表示中（コメントはこのファイルに）` | apps/web/src/features/editor/RevisionFiles.tsx:54 |
| `・ダウンロードして開く` | apps/web/src/features/editor/RevisionFiles.tsx:56 |
| `${a.fileName} を開く` | apps/web/src/features/editor/RevisionFiles.tsx:66 |
| `開く` | apps/web/src/features/editor/RevisionFiles.tsx:67 |
| `${a.fileName} をダウンロード` | apps/web/src/features/editor/RevisionFiles.tsx:74 |
| `ダウンロード` | apps/web/src/features/editor/RevisionFiles.tsx:75 |
| `横に一覧` | apps/web/src/features/editor/useEditorLayout.ts:10 |
| `ピンの高さに並べる` | apps/web/src/features/editor/useEditorLayout.ts:11 |
| `ピンだけ` | apps/web/src/features/editor/useEditorLayout.ts:12 |
| `新しい版を提出` | apps/web/src/features/editor/VersionsTab.tsx:54 |
| `まだ版がありません` | apps/web/src/features/editor/VersionsTab.tsx:66 |
| `校了版` | apps/web/src/features/editor/VersionsTab.tsx:81 |
| `表示中` | apps/web/src/features/editor/VersionsTab.tsx:87 |
| `開く` | apps/web/src/features/editor/VersionsTab.tsx:90 |
| `受付中・締切 ${…}` | apps/web/src/features/editor/VersionsTab.tsx:96 |
| `受付終了` | apps/web/src/features/editor/VersionsTab.tsx:99 |
| `（代理提出）` | apps/web/src/features/editor/VersionsTab.tsx:101 |
| `・未対応 ${r.openFindingCount}` | apps/web/src/features/editor/VersionsTab.tsx:102 |
| `・専門確認 ${r.pendingChecks.length}` | apps/web/src/features/editor/VersionsTab.tsx:103 |
| `代理提出の理由: ${r.proxyReason}` | apps/web/src/features/editor/VersionsTab.tsx:106 |
| `見てほしい観点: ${r.focusNotes}` | apps/web/src/features/editor/VersionsTab.tsx:110 |
| `この版を無効化` | apps/web/src/features/editor/VersionsTab.tsx:119 |
| `閉じる` | apps/web/src/features/editor/VersionsTab.tsx:123 |
| `誤提出した版を無効化` | apps/web/src/features/editor/VersionsTab.tsx:124 |
| `${current?.label}の受付を終了して「無効」にします。添付とコメントは履歴に残り、版番号は欠番になります。` | apps/web/src/features/editor/VersionsTab.tsx:128 |
| `理由` | apps/web/src/features/editor/VersionsTab.tsx:130 |
| `例: 別の制作物のファイルを提出した` | apps/web/src/features/editor/VersionsTab.tsx:135 |
| `キャンセル` | apps/web/src/features/editor/VersionsTab.tsx:141 |
| `無効化する` | apps/web/src/features/editor/VersionsTab.tsx:148 |
| `この形式は比較できません` | apps/web/src/features/editor/viewers.tsx:190 |
| `外部での議論の結果` | apps/web/src/features/editor/viewers.tsx:202 |
| `外部で議論した結論は合意事項としてコメントに残ります` | apps/web/src/features/editor/viewers.tsx:202 |
| `合意事項として記録` | apps/web/src/features/editor/viewers.tsx:212 |
| `この形式はブラウザ内でプレビューできません${…}` | apps/web/src/features/editor/viewers.tsx:222 |
| `ダウンロード` | apps/web/src/features/editor/viewers.tsx:225 |
| `文章を読み込んでいます` | apps/web/src/features/editor/viewers.tsx:238 |
| `${…}の外部リンク「${url}」` | apps/web/src/features/editor/viewers.tsx:362 |
| `この版` | apps/web/src/features/editor/viewers.tsx:362,512,589 |
| `外部ツール上のコメントは同期されません。結論はここに記録してください。` | apps/web/src/features/editor/viewers.tsx:391 |
| `比較する版の文章を読み込んでいます` | apps/web/src/features/editor/viewers.tsx:471 |
| `${…}の添付「${artifact.fileName}」` | apps/web/src/features/editor/viewers.tsx:512,562,589,608 |
| `（${…} 取得）` | apps/web/src/features/editor/viewers.tsx:544 |
| `Figma で開く` | apps/web/src/features/editor/viewers.tsx:550 |
| `比較する版` | apps/web/src/features/editor/viewers.tsx:562,608 |

## features/home

49 件（47 行）

| 文字列 | 場所 |
| --- | --- |
| `期限超過` | apps/web/src/features/home/DashboardOverview.tsx:25,67 |
| `締切` | apps/web/src/features/home/DashboardOverview.tsx:26,28 |
| `・未対応 ${i.count}` | apps/web/src/features/home/DashboardOverview.tsx:26 |
| `校正者が未割り当て` | apps/web/src/features/home/DashboardOverview.tsx:28 |
| `14 日間更新なし` | apps/web/src/features/home/DashboardOverview.tsx:29 |
| `最終更新 ${…}` | apps/web/src/features/home/DashboardOverview.tsx:29 |
| `納期が近い` | apps/web/src/features/home/DashboardOverview.tsx:30 |
| `納期` | apps/web/src/features/home/DashboardOverview.tsx:30 |
| `サマリー` | apps/web/src/features/home/DashboardOverview.tsx:61 |
| `締切が近い` | apps/web/src/features/home/DashboardOverview.tsx:62 |
| `次は ${…}` | apps/web/src/features/home/DashboardOverview.tsx:64 |
| `未解決のコメント` | apps/web/src/features/home/DashboardOverview.tsx:68 |
| `コメントの解決 ${overview.threads.done} / ${comments}` | apps/web/src/features/home/DashboardOverview.tsx:73 |
| `解決 ${overview.threads.done} / ${comments}` | apps/web/src/features/home/DashboardOverview.tsx:74 |
| `件` | apps/web/src/features/home/DashboardOverview.tsx:99 |
| `制作物の状況` | apps/web/src/features/home/DashboardOverview.tsx:161 |
| `${…} 時点` | apps/web/src/features/home/DashboardOverview.tsx:164 |
| `滞っている制作物` | apps/web/src/features/home/DashboardOverview.tsx:199 |
| `閉じる` | apps/web/src/features/home/DashboardOverview.tsx:233 |
| `すべて表示（${all.length} 件）` | apps/web/src/features/home/DashboardOverview.tsx:233 |
| `状態の内訳` | apps/web/src/features/home/DashboardOverview.tsx:258 |
| `全 ${total} 件` | apps/web/src/features/home/DashboardOverview.tsx:261 |
| `状態の内訳: ${summary}` | apps/web/src/features/home/DashboardOverview.tsx:263 |
| `校正の進み` | apps/web/src/features/home/DashboardOverview.tsx:299 |
| `校正の完了` | apps/web/src/features/home/DashboardOverview.tsx:304 |
| `未完了の専門確認` | apps/web/src/features/home/DashboardOverview.tsx:312 |
| `局別` | apps/web/src/features/home/DashboardOverview.tsx:359 |
| `局別の制作物` | apps/web/src/features/home/DashboardOverview.tsx:361 |
| `局` | apps/web/src/features/home/DashboardOverview.tsx:364 |
| `制作物` | apps/web/src/features/home/DashboardOverview.tsx:365 |
| `校正中` | apps/web/src/features/home/DashboardOverview.tsx:366 |
| `未解決` | apps/web/src/features/home/DashboardOverview.tsx:367 |
| `校了` | apps/web/src/features/home/DashboardOverview.tsx:368 |
| `未設定` | apps/web/src/features/home/DashboardOverview.tsx:375 |
| `ピン留めしました` | apps/web/src/features/home/PinButton.tsx:20 |
| `ピン留めを外しました` | apps/web/src/features/home/PinButton.tsx:20 |
| `ピン留めを外す` | apps/web/src/features/home/PinButton.tsx:22 |
| `ピン留め` | apps/web/src/features/home/PinButton.tsx:22 |
| `${t.acceptingLabel}が受付中` | apps/web/src/features/home/SubmitPicker.tsx:59 |
| `最新 ${t.latestLabel}` | apps/web/src/features/home/SubmitPicker.tsx:61 |
| `まだ版がありません` | apps/web/src/features/home/SubmitPicker.tsx:62 |
| `納期 ${…}` | apps/web/src/features/home/SubmitPicker.tsx:66 |
| `版を提出できる制作物はありません` | apps/web/src/features/home/SubmitPicker.tsx:118 |
| `あなたが制作者になっている進行中の制作物がないためです。制作物の担当はシステム管理者が登録します。` | apps/web/src/features/home/SubmitPicker.tsx:120 |
| `版を提出する制作物` | apps/web/src/features/home/SubmitPicker.tsx:141 |
| `閉じる` | apps/web/src/features/home/SubmitPicker.tsx:158 |
| `キャンセル` | apps/web/src/features/home/SubmitPicker.tsx:185 |

## features/notation

242 件（232 行）

| 文字列 | 場所 |
| --- | --- |
| `AI に校正の候補を出してもらう` | apps/web/src/features/notation/AiAssist.tsx:59 |
| `AI が確認しています` | apps/web/src/features/notation/AiAssist.tsx:63,64 |
| `AI（${result.provider}）の候補はありません` | apps/web/src/features/notation/AiAssist.tsx:72 |
| `AI（${result.provider}）の候補 ${result.candidates.length} 件。誤りと決まったものではありません。` | apps/web/src/features/notation/AiAssist.tsx:76 |
| `AI の候補` | apps/web/src/features/notation/AiAssist.tsx:80 |
| `「${f.suggestion}」に修正` | apps/web/src/features/notation/AiAssist.tsx:86 |
| `修正` | apps/web/src/features/notation/AiAssist.tsx:87 |
| `この候補を閉じる` | apps/web/src/features/notation/AiAssist.tsx:99 |
| `閉じる` | apps/web/src/features/notation/AiAssist.tsx:114 |
| `外部の AI に送ります` | apps/web/src/features/notation/AiAssist.tsx:115 |
| `この文章（${chars} 文字）と表記ルールを ${status.provider} に送り、校正の候補を受け取ります。 候補は保存されず、ルールやコメントが自動で変わることはありません。` | apps/web/src/features/notation/AiAssist.tsx:118 |
| `送信の記録（誰が・いつ・文字数）は監査ログに残ります。送り先の利用規約に従って扱われます。` | apps/web/src/features/notation/AiAssist.tsx:123 |
| `キャンセル` | apps/web/src/features/notation/AiAssist.tsx:128 |
| `送信する` | apps/web/src/features/notation/AiAssist.tsx:131 |
| `保存した原稿をバックグラウンドで校正する` | apps/web/src/features/notation/AiBackground.tsx:37 |
| `保存した原稿を AI に送信します。候補は自分だけが閲覧できる状態で最大 1 時間保存されます。原稿を変更した場合は結果を保存しません。` | apps/web/src/features/notation/AiBackground.tsx:39 |
| `候補の一時保存に同意する` | apps/web/src/features/notation/AiBackground.tsx:44 |
| `保存した原稿を送信` | apps/web/src/features/notation/AiBackground.tsx:51 |
| `AI が確認しています` | apps/web/src/features/notation/AiBackground.tsx:55 |
| `キャンセル` | apps/web/src/features/notation/AiBackground.tsx:57 |
| `候補の保存期間が終了しました。` | apps/web/src/features/notation/AiBackground.tsx:62 |
| `${result.provider} の候補（要確認）` | apps/web/src/features/notation/AiBackground.tsx:64 |
| `${book.categories.length} 件` | apps/web/src/features/notation/CategoriesPanel.tsx:42 |
| `カテゴリを追加` | apps/web/src/features/notation/CategoriesPanel.tsx:47,148 |
| `カテゴリがありません` | apps/web/src/features/notation/CategoriesPanel.tsx:52 |
| `カテゴリ` | apps/web/src/features/notation/CategoriesPanel.tsx:54 |
| `継承 ${…}` | apps/web/src/features/notation/CategoriesPanel.tsx:65 |
| `管理者 ${…}` | apps/web/src/features/notation/CategoriesPanel.tsx:66 |
| `未設定` | apps/web/src/features/notation/CategoriesPanel.tsx:66 |
| `ルール ${…}` | apps/web/src/features/notation/CategoriesPanel.tsx:72 |
| `自分自身は継承できません` | apps/web/src/features/notation/CategoriesPanel.tsx:127 |
| `存在しないカテゴリ: ${…}` | apps/web/src/features/notation/CategoriesPanel.tsx:129 |
| `カテゴリを保存しました` | apps/web/src/features/notation/CategoriesPanel.tsx:134 |
| `閉じる` | apps/web/src/features/notation/CategoriesPanel.tsx:147,221 |
| `コード` | apps/web/src/features/notation/CategoriesPanel.tsx:151 |
| `例: F（英字と数字。あとから変更できません）` | apps/web/src/features/notation/CategoriesPanel.tsx:151 |
| `ルール ${…} 件` | apps/web/src/features/notation/CategoriesPanel.tsx:159 |
| `名前` | apps/web/src/features/notation/CategoriesPanel.tsx:162 |
| `説明` | apps/web/src/features/notation/CategoriesPanel.tsx:169 |
| `継承するカテゴリ` | apps/web/src/features/notation/CategoriesPanel.tsx:177 |
| `カンマ区切り。例: A1, A2, A3` | apps/web/src/features/notation/CategoriesPanel.tsx:180 |
| `継承を変更できるのはシステム管理者だけです` | apps/web/src/features/notation/CategoriesPanel.tsx:181 |
| `運用メモ` | apps/web/src/features/notation/CategoriesPanel.tsx:192 |
| `ルールにできない説明・方針（スプレッドシートの説明行・管理メモなど）` | apps/web/src/features/notation/CategoriesPanel.tsx:193 |
| `カテゴリ管理者` | apps/web/src/features/notation/CategoriesPanel.tsx:204 |
| `このカテゴリのルールを直せる人` | apps/web/src/features/notation/CategoriesPanel.tsx:205 |
| `管理者: ${…}` | apps/web/src/features/notation/CategoriesPanel.tsx:211 |
| `未設定（システム管理者が管理）` | apps/web/src/features/notation/CategoriesPanel.tsx:214 |
| `キャンセル` | apps/web/src/features/notation/CategoriesPanel.tsx:221 |
| `保存` | apps/web/src/features/notation/CategoriesPanel.tsx:229 |
| `表記統一のカテゴリ` | apps/web/src/features/notation/CategoryPicker.tsx:26 |
| `よく使う組み合わせ` | apps/web/src/features/notation/CategoryPicker.tsx:27 |
| `（継承で適用）` | apps/web/src/features/notation/CategoryPicker.tsx:47 |
| `未選択のときは表記の検査をしません` | apps/web/src/features/notation/CategoryPicker.tsx:55 |
| `B・C・D は A1〜A3 の一般ルールも継承します。用途に近いカテゴリのルールが優先されます。` | apps/web/src/features/notation/CategoryPicker.tsx:56 |
| `${…}・${f.ruleId} 改訂 ${f.ruleRevision}` | apps/web/src/features/notation/FindingList.tsx:33 |
| `要確認` | apps/web/src/features/notation/FindingList.tsx:33 |
| `（候補なし）` | apps/web/src/features/notation/FindingList.tsx:39 |
| `（例外: ${f.exceptionNote}）` | apps/web/src/features/notation/FindingList.tsx:43 |
| `ファイルを読み込めませんでした。CSV か、この画面で書き出した JSON かを確認してください。` | apps/web/src/features/notation/ImportDialog.tsx:62 |
| `5 MB までのファイルを選んでください` | apps/web/src/features/notation/ImportDialog.tsx:73 |
| `取り込み: ${fileName}` | apps/web/src/features/notation/ImportDialog.tsx:104 |
| `追加 ${created}・更新 ${updated}・既存のため除外 ${skipped}${…}` | apps/web/src/features/notation/ImportDialog.tsx:112 |
| `・失敗 ${errors.length}` | apps/web/src/features/notation/ImportDialog.tsx:112 |
| `閉じる` | apps/web/src/features/notation/ImportDialog.tsx:124 |
| `ルールを取り込む` | apps/web/src/features/notation/ImportDialog.tsx:125 |
| `CSV（表記統一のスプレッドシート）か、この画面で書き出した JSON を選びます。年度の無い行には下で選んだ年度を付けます。取り込む前に内容を確認できます。` | apps/web/src/features/notation/ImportDialog.tsx:128 |
| `ファイルを選択` | apps/web/src/features/notation/ImportDialog.tsx:141 |
| `年度の指定が無い行の年度` | apps/web/src/features/notation/ImportDialog.tsx:145 |
| `取り込みの内容` | apps/web/src/features/notation/ImportDialog.tsx:159 |
| `ルール ${preview.rules.length}` | apps/web/src/features/notation/ImportDialog.tsx:160 |
| `既存の ID ${…}` | apps/web/src/features/notation/ImportDialog.tsx:161 |
| `説明行 ${preview.notes.length}` | apps/web/src/features/notation/ImportDialog.tsx:162 |
| `警告 ${preview.warnings.length}` | apps/web/src/features/notation/ImportDialog.tsx:163,195 |
| `重複 ${…}` | apps/web/src/features/notation/ImportDialog.tsx:164 |
| `${…}矛盾 ${preview.conflicts.length}` | apps/web/src/features/notation/ImportDialog.tsx:166 |
| `権限なしで除外 ${blocked.length}（${…}）` | apps/web/src/features/notation/ImportDialog.tsx:172 |
| `矛盾（同じ誤表記に別の統一表記）${preview.conflicts.length}` | apps/web/src/features/notation/ImportDialog.tsx:181 |
| `${w.line} 行目` | apps/web/src/features/notation/ImportDialog.tsx:200 |
| `説明行（カテゴリの運用メモに入れます）${preview.notes.length}` | apps/web/src/features/notation/ImportDialog.tsx:209 |
| `${n.categoryCode}・${n.line} 行目` | apps/web/src/features/notation/ImportDialog.tsx:216 |
| `取り込むルール ${preview.rules.length}` | apps/web/src/features/notation/ImportDialog.tsx:224 |
| `取り込むルール` | apps/web/src/features/notation/ImportDialog.tsx:226 |
| `権限なし` | apps/web/src/features/notation/ImportDialog.tsx:231 |
| `上書き` | apps/web/src/features/notation/ImportDialog.tsx:234 |
| `既存のため除外` | apps/web/src/features/notation/ImportDialog.tsx:235 |
| `追加` | apps/web/src/features/notation/ImportDialog.tsx:236 |
| `全年度` | apps/web/src/features/notation/ImportDialog.tsx:249 |
| `同じ ID のルールがあれば上書きする（改訂として履歴に残ります）` | apps/web/src/features/notation/ImportDialog.tsx:263 |
| `キャンセル` | apps/web/src/features/notation/ImportDialog.tsx:270 |
| `取り込む` | apps/web/src/features/notation/ImportDialog.tsx:277 |
| `「${f.suggestion}」に統一` | apps/web/src/features/notation/NotationPanel.tsx:103 |
| `${n} 件を修正` | apps/web/src/features/notation/NotationPanel.tsx:159 |
| `表記ルールを読み込んでいます` | apps/web/src/features/notation/NotationPanel.tsx:171 |
| `この制作物は表記統一のカテゴリが未設定のため、表記の検査をしていません` | apps/web/src/features/notation/NotationPanel.tsx:176 |
| `制作物の「編集」でカテゴリ（一般・企画対応・文書 など）を選ぶと検査します` | apps/web/src/features/notation/NotationPanel.tsx:179 |
| `検査しています…` | apps/web/src/features/notation/NotationPanel.tsx:186 |
| `確認箇所 ${check.findings.length} 件` | apps/web/src/features/notation/NotationPanel.tsx:186 |
| `・カテゴリ ${…}・ルール ${check.ruleCount} 件` | apps/web/src/features/notation/NotationPanel.tsx:188 |
| `文章が長いため、一部だけを検査しました` | apps/web/src/features/notation/NotationPanel.tsx:192 |
| `使えないルール ${check.skipped.length} 件（正規表現の誤り）を除いて検査しています` | apps/web/src/features/notation/NotationPanel.tsx:196 |
| `一括修正（${fixable.length} 件）` | apps/web/src/features/notation/NotationPanel.tsx:202 |
| `${lastFix}しました` | apps/web/src/features/notation/NotationPanel.tsx:207 |
| `元に戻す` | apps/web/src/features/notation/NotationPanel.tsx:215 |
| `表記の確認箇所はありません` | apps/web/src/features/notation/NotationPanel.tsx:220 |
| `表記の確認箇所` | apps/web/src/features/notation/NotationPanel.tsx:223 |
| `「${f.original}」へ移動` | apps/web/src/features/notation/NotationPanel.tsx:228 |
| `該当箇所へ移動` | apps/web/src/features/notation/NotationPanel.tsx:229 |
| `「${f.suggestion}」に修正` | apps/web/src/features/notation/NotationPanel.tsx:236 |
| `修正` | apps/web/src/features/notation/NotationPanel.tsx:237 |
| `この確認箇所を無視` | apps/web/src/features/notation/NotationPanel.tsx:244 |
| `無視（この画面を開いている間）` | apps/web/src/features/notation/NotationPanel.tsx:245 |
| `検査はこの端末の中で行い、文章を外部に送りません` | apps/web/src/features/notation/NotationPanel.tsx:254 |
| `追加` | apps/web/src/features/notation/ProposalsPanel.tsx:23 |
| `変更` | apps/web/src/features/notation/ProposalsPanel.tsx:23 |
| `誤表記の報告` | apps/web/src/features/notation/ProposalsPanel.tsx:23 |
| `未処理` | apps/web/src/features/notation/ProposalsPanel.tsx:24 |
| `承認` | apps/web/src/features/notation/ProposalsPanel.tsx:24,46,163 |
| `却下` | apps/web/src/features/notation/ProposalsPanel.tsx:24,46,152 |
| `承認してルールに反映しました` | apps/web/src/features/notation/ProposalsPanel.tsx:40 |
| `却下しました` | apps/web/src/features/notation/ProposalsPanel.tsx:40 |
| `${r.done.length} 件を${…}しました${…}` | apps/web/src/features/notation/ProposalsPanel.tsx:46 |
| `（${r.failed.length} 件は処理できませんでした）` | apps/web/src/features/notation/ProposalsPanel.tsx:46 |
| `状態` | apps/web/src/features/notation/ProposalsPanel.tsx:58 |
| `判断のメモ（任意）` | apps/web/src/features/notation/ProposalsPanel.tsx:68 |
| `選んだものを却下` | apps/web/src/features/notation/ProposalsPanel.tsx:76 |
| `選んだものを承認（${picked.length}）` | apps/web/src/features/notation/ProposalsPanel.tsx:83 |
| `提案を読み込んでいます` | apps/web/src/features/notation/ProposalsPanel.tsx:89 |
| `未処理の提案はありません` | apps/web/src/features/notation/ProposalsPanel.tsx:92 |
| `該当する提案はありません` | apps/web/src/features/notation/ProposalsPanel.tsx:92 |
| `「${p.title}」を選ぶ` | apps/web/src/features/notation/ProposalsPanel.tsx:105 |
| `元の制作物を閲覧できないため、文脈は表示しません` | apps/web/src/features/notation/ProposalsPanel.tsx:128 |
| `・賛同 ${p.supporters.length}` | apps/web/src/features/notation/ProposalsPanel.tsx:139 |
| `・ルール ${p.resultRuleId} 改訂 ${p.resultRevision}` | apps/web/src/features/notation/ProposalsPanel.tsx:142 |
| `編集して承認` | apps/web/src/features/notation/ProposalsPanel.tsx:156,178 |
| `閉じる` | apps/web/src/features/notation/ProposalsPanel.tsx:174 |
| `編集した内容で承認しました` | apps/web/src/features/notation/ProposalsPanel.tsx:197 |
| `同じ内容の提案があったので、賛同として追加しました` | apps/web/src/features/notation/ProposeDialog.tsx:62 |
| `提案を送りました。担当者が承認すると反映されます` | apps/web/src/features/notation/ProposeDialog.tsx:63 |
| `閉じる` | apps/web/src/features/notation/ProposeDialog.tsx:69 |
| `表記ルールに提案` | apps/web/src/features/notation/ProposeDialog.tsx:70 |
| `提案の種類` | apps/web/src/features/notation/ProposeDialog.tsx:76 |
| `ルールの追加` | apps/web/src/features/notation/ProposeDialog.tsx:80 |
| `誤表記の報告` | apps/web/src/features/notation/ProposeDialog.tsx:81 |
| `カテゴリ` | apps/web/src/features/notation/ProposeDialog.tsx:84 |
| `誤表記` | apps/web/src/features/notation/ProposeDialog.tsx:94 |
| `統一表記` | apps/web/src/features/notation/ProposeDialog.tsx:98 |
| `正しいと思う表記（任意）` | apps/web/src/features/notation/ProposeDialog.tsx:98 |
| `理由（任意）` | apps/web/src/features/notation/ProposeDialog.tsx:104 |
| `キャンセル` | apps/web/src/features/notation/ProposeDialog.tsx:110 |
| `提案する` | apps/web/src/features/notation/ProposeDialog.tsx:117 |
| `この語句の中なら除外` | apps/web/src/features/notation/RuleEditor.tsx:67 |
| `直前がこの正規表現なら除外` | apps/web/src/features/notation/RuleEditor.tsx:68 |
| `直後がこの正規表現なら除外` | apps/web/src/features/notation/RuleEditor.tsx:69 |
| `このカテゴリでは適用しない` | apps/web/src/features/notation/RuleEditor.tsx:70 |
| `ルールを更新しました` | apps/web/src/features/notation/RuleEditor.tsx:146 |
| `ルールを追加しました` | apps/web/src/features/notation/RuleEditor.tsx:146 |
| `同じ内容の提案があったので、賛同として追加しました` | apps/web/src/features/notation/RuleEditor.tsx:161 |
| `提案を送りました。カテゴリ管理者が承認すると反映されます` | apps/web/src/features/notation/RuleEditor.tsx:162 |
| `カテゴリ` | apps/web/src/features/notation/RuleEditor.tsx:176 |
| `ルール ID` | apps/web/src/features/notation/RuleEditor.tsx:185 |
| `変更できません` | apps/web/src/features/notation/RuleEditor.tsx:185 |
| `空なら自動で付けます` | apps/web/src/features/notation/RuleEditor.tsx:185 |
| `項目名` | apps/web/src/features/notation/RuleEditor.tsx:194 |
| `統一表記（先頭が修正候補）` | apps/web/src/features/notation/RuleEditor.tsx:198 |
| `1 行に 1 つ` | apps/web/src/features/notation/RuleEditor.tsx:198,205 |
| `誤表記（文字どおり）` | apps/web/src/features/notation/RuleEditor.tsx:205 |
| `正規表現` | apps/web/src/features/notation/RuleEditor.tsx:214 |
| `1 行に 1 つ。置換に $1 を使えます。入れ子の繰り返し（(a+)+ など）は使えません` | apps/web/src/features/notation/RuleEditor.tsx:215 |
| `説明` | apps/web/src/features/notation/RuleEditor.tsx:225 |
| `確認箇所の理由として表示します` | apps/web/src/features/notation/RuleEditor.tsx:225 |
| `例外` | apps/web/src/features/notation/RuleEditor.tsx:232 |
| `例外の種類` | apps/web/src/features/notation/RuleEditor.tsx:236 |
| `条件` | apps/web/src/features/notation/RuleEditor.tsx:254 |
| `例: C` | apps/web/src/features/notation/RuleEditor.tsx:255 |
| `例: 物\|もの` | apps/web/src/features/notation/RuleEditor.tsx:255 |
| `メモ` | apps/web/src/features/notation/RuleEditor.tsx:265 |
| `メモ（例: 本動詞は漢字）` | apps/web/src/features/notation/RuleEditor.tsx:266 |
| `この例外を削除` | apps/web/src/features/notation/RuleEditor.tsx:276 |
| `例外を追加` | apps/web/src/features/notation/RuleEditor.tsx:293 |
| `適用範囲・年度・厳格さ・言語` | apps/web/src/features/notation/RuleEditor.tsx:297 |
| `厳格さ` | apps/web/src/features/notation/RuleEditor.tsx:299 |
| `言語` | apps/web/src/features/notation/RuleEditor.tsx:311 |
| `年度（MF の回）` | apps/web/src/features/notation/RuleEditor.tsx:323 |
| `空なら全年度。例: 100` | apps/web/src/features/notation/RuleEditor.tsx:323 |
| `優先度` | apps/web/src/features/notation/RuleEditor.tsx:330 |
| `同じ箇所で競合したとき大きい方` | apps/web/src/features/notation/RuleEditor.tsx:330 |
| `適用範囲` | apps/web/src/features/notation/RuleEditor.tsx:339 |
| `カテゴリをカンマ区切りで書きます（例: B, C）。空なら、このルールのカテゴリを選んだ制作物に適用します` | apps/web/src/features/notation/RuleEditor.tsx:340 |
| `変更の理由` | apps/web/src/features/notation/RuleEditor.tsx:357 |
| `提案の理由` | apps/web/src/features/notation/RuleEditor.tsx:357 |
| `履歴に残ります` | apps/web/src/features/notation/RuleEditor.tsx:358 |
| `無効にする` | apps/web/src/features/notation/RuleEditor.tsx:371 |
| `有効にする` | apps/web/src/features/notation/RuleEditor.tsx:371 |
| `キャンセル` | apps/web/src/features/notation/RuleEditor.tsx:376 |
| `この内容で承認` | apps/web/src/features/notation/RuleEditor.tsx:383 |
| `保存` | apps/web/src/features/notation/RuleEditor.tsx:383 |
| `変更を提案` | apps/web/src/features/notation/RuleEditor.tsx:383 |
| `追加を提案` | apps/web/src/features/notation/RuleEditor.tsx:383 |
| `作成` | apps/web/src/features/notation/RuleEditor.tsx:400 |
| `変更` | apps/web/src/features/notation/RuleEditor.tsx:401 |
| `無効化` | apps/web/src/features/notation/RuleEditor.tsx:402 |
| `有効化` | apps/web/src/features/notation/RuleEditor.tsx:403 |
| `取り込み` | apps/web/src/features/notation/RuleEditor.tsx:404 |
| `提案の承認` | apps/web/src/features/notation/RuleEditor.tsx:405 |
| `変更履歴（${hist.length}）` | apps/web/src/features/notation/RuleEditor.tsx:413 |
| `変更履歴` | apps/web/src/features/notation/RuleEditor.tsx:414 |
| `改訂 ${h.revision}・${…}` | apps/web/src/features/notation/RuleEditor.tsx:418 |
| `ルール ID` | apps/web/src/features/notation/RuleTable.tsx:46 |
| `統一表記` | apps/web/src/features/notation/RuleTable.tsx:53 |
| `誤表記` | apps/web/src/features/notation/RuleTable.tsx:67 |
| `ルール名` | apps/web/src/features/notation/RuleTable.tsx:85 |
| `カテゴリ` | apps/web/src/features/notation/RuleTable.tsx:93 |
| `厳格さ` | apps/web/src/features/notation/RuleTable.tsx:110 |
| `年度` | apps/web/src/features/notation/RuleTable.tsx:118 |
| `適用する年度（MF の回）` | apps/web/src/features/notation/RuleTable.tsx:119 |
| `全年度` | apps/web/src/features/notation/RuleTable.tsx:128 |
| `状態` | apps/web/src/features/notation/RuleTable.tsx:133 |
| `有効` | apps/web/src/features/notation/RuleTable.tsx:135 |
| `無効` | apps/web/src/features/notation/RuleTable.tsx:135 |
| `ルール` | apps/web/src/features/notation/RuleTable.tsx:256 |
| `去年の5月祭では、本郷の出し物にご参加頂きありがとうございました。お問合せは下記まで。` | apps/web/src/features/notation/RuleTester.tsx:14 |
| `試す文章` | apps/web/src/features/notation/RuleTester.tsx:26 |
| `適用されるルール ${result.rules} 件（MF100）・ブラウザ内で検査し、外部には送りません` | apps/web/src/features/notation/RuleTester.tsx:27 |
| `使えないルール: ${…}` | apps/web/src/features/notation/RuleTester.tsx:33 |
| `確認箇所はありません` | apps/web/src/features/notation/RuleTester.tsx:37 |
| `試した結果` | apps/web/src/features/notation/RuleTester.tsx:39 |
| `意味が近い表記ルールを探す` | apps/web/src/features/notation/SemanticRuleSearch.tsx:19 |
| `探したい内容` | apps/web/src/features/notation/SemanticRuleSearch.tsx:21 |
| `検索文を Cloudflare Workers AI に送ることに同意する` | apps/web/src/features/notation/SemanticRuleSearch.tsx:26 |
| `検索` | apps/web/src/features/notation/SemanticRuleSearch.tsx:33 |
| `${rule.title}（改訂 ${rule.revision}）: ${…} — ${rule.description}` | apps/web/src/features/notation/SemanticRuleSearch.tsx:39 |

## features/notifications

47 件（36 行）

| 文字列 | 場所 |
| --- | --- |
| `メンション` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:11 |
| `返信・コメント` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:12 |
| `コメントの採否` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:13 |
| `割り当て・確認依頼` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:14 |
| `期限・リマインド` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:15 |
| `表記ルールの提案` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:16 |
| `その他` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:17 |
| `通知の内容` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:42 |
| `通知に内容を表示` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:46 |
| `通知の種類` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:57 |
| `通知は許可されませんでした。端末の設定 › 通知 から変更できます` | apps/web/src/features/notifications/NotificationPrompt.tsx:58 |
| `通知をオンにしますか？` | apps/web/src/features/notifications/NotificationPrompt.tsx:81 |
| `コメントやメンション、締切の通知を、この端末のバナーで受け取れます。未読の数はアプリのアイコンにも出ます。` | apps/web/src/features/notifications/NotificationPrompt.tsx:85 |
| `あとからでも、右上のアカウントの「通知の設定」でオン・オフできます` | apps/web/src/features/notifications/NotificationPrompt.tsx:88 |
| `あとで` | apps/web/src/features/notifications/NotificationPrompt.tsx:93 |
| `オンにする` | apps/web/src/features/notifications/NotificationPrompt.tsx:96 |
| `未読 ${unread} 件` | apps/web/src/features/notifications/NotificationsBell.tsx:97 |
| `通知（未読 ${unread} 件）` | apps/web/src/features/notifications/NotificationsBell.tsx:124 |
| `通知` | apps/web/src/features/notifications/NotificationsBell.tsx:124,150,246,251,270 |
| `・${n} 件` | apps/web/src/features/notifications/NotificationsBell.tsx:137 |
| `未読のみ` | apps/web/src/features/notifications/NotificationsBell.tsx:161,254 |
| `すべて既読にする` | apps/web/src/features/notifications/NotificationsBell.tsx:166,263 |
| `通知はありません` | apps/web/src/features/notifications/NotificationsBell.tsx:170,268 |
| `未読` | apps/web/src/features/notifications/NotificationsBell.tsx:182,285 |
| `未読に戻す` | apps/web/src/features/notifications/NotificationsBell.tsx:195,299 |
| `続きを表示` | apps/web/src/features/notifications/NotificationsBell.tsx:211,313 |
| `通知が許可されませんでした` | apps/web/src/features/notifications/PushSetting.tsx:20 |
| `iPhone・iPad は「ホーム画面に追加」したアプリで受け取れます` | apps/web/src/features/notifications/PushSetting.tsx:29 |
| `端末の設定で通知が拒否されています（設定 › 通知 から変更できます）` | apps/web/src/features/notifications/PushSetting.tsx:31 |
| `デモ: この端末の中で起きた通知をバナーとアイコンの数字で表示します` | apps/web/src/features/notifications/PushSetting.tsx:33 |
| `アプリを閉じていても届きます` | apps/web/src/features/notifications/PushSetting.tsx:34 |
| `この端末にも通知を送る` | apps/web/src/features/notifications/PushSetting.tsx:44 |
| `閉じる` | apps/web/src/features/notifications/PushSettingDialog.tsx:17,27 |
| `通知の設定` | apps/web/src/features/notifications/PushSettingDialog.tsx:20 |
| `通知をオンにしました` | apps/web/src/features/notifications/useDevicePush.ts:21 |
| `新しい通知は、このようにバナーで届きます。未読の数はアプリのアイコンにも出ます` | apps/web/src/features/notifications/useDevicePush.ts:22 |

## features/presence

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `${others.length} 人が閲覧中` | apps/web/src/features/presence/WorkPresence.tsx:49 |

## features/processing

21 件（21 行）

| 文字列 | 場所 |
| --- | --- |
| `画像プレビュー` | apps/web/src/features/processing/ProcessingTools.tsx:13 |
| `動画の静止画` | apps/web/src/features/processing/ProcessingTools.tsx:14 |
| `動画の配信用コピー` | apps/web/src/features/processing/ProcessingTools.tsx:15 |
| `公開ページの画像` | apps/web/src/features/processing/ProcessingTools.tsx:16 |
| `変換プレビュー` | apps/web/src/features/processing/ProcessingTools.tsx:17 |
| `処理を開始できませんでした` | apps/web/src/features/processing/ProcessingTools.tsx:69 |
| `プレビューを取得できませんでした` | apps/web/src/features/processing/ProcessingTools.tsx:81 |
| `派生プレビュー` | apps/web/src/features/processing/ProcessingTools.tsx:108 |
| `閉じる` | apps/web/src/features/processing/ProcessingTools.tsx:110 |
| `派生プレビューを作成` | apps/web/src/features/processing/ProcessingTools.tsx:111 |
| `処理` | apps/web/src/features/processing/ProcessingTools.tsx:114 |
| `公開ページの URL` | apps/web/src/features/processing/ProcessingTools.tsx:125 |
| `時点（秒）` | apps/web/src/features/processing/ProcessingTools.tsx:131 |
| `Cloudflare で処理し、原本とは別のファイルを保存します。提出済みの版は変更しません。` | apps/web/src/features/processing/ProcessingTools.tsx:141 |
| `処理と派生物の保存に同意する` | apps/web/src/features/processing/ProcessingTools.tsx:148 |
| `処理中です` | apps/web/src/features/processing/ProcessingTools.tsx:152 |
| `キャンセル` | apps/web/src/features/processing/ProcessingTools.tsx:154 |
| `プレビューを表示` | apps/web/src/features/processing/ProcessingTools.tsx:161 |
| `生成したプレビュー` | apps/web/src/features/processing/ProcessingTools.tsx:165 |
| `作成` | apps/web/src/features/processing/ProcessingTools.tsx:177 |
| `配信用動画をまだ再生できません。変換完了後に開き直してください。` | apps/web/src/features/processing/ProcessingTools.tsx:214 |

## features/proofread

11 件（11 行）

| 文字列 | 場所 |
| --- | --- |
| `自動校正を準備しています` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:30 |
| `自動校正を待っています（提出者などの端末で検査します）` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:31 |
| `自動校正に失敗したファイルがあります（${failed.length} 件）` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:33 |
| `自動校正: 表記のコメント ${findings} 件` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:34 |
| `再試行` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:39 |
| `自動校正の進み具合` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:48 |
| `${name} を読み込んでいます` | apps/web/src/features/proofread/useAutoProofread.ts:51 |
| `${name} の文字を取り出しています（${d}/${t} ページ）` | apps/web/src/features/proofread/useAutoProofread.ts:59 |
| `${name} の文字の無いページを画像から読み取っています（${d}/${t}）` | apps/web/src/features/proofread/useAutoProofread.ts:70 |
| `${name} の文字を画像から読み取っています（${…}%）` | apps/web/src/features/proofread/useAutoProofread.ts:78 |
| `${name} を表記ルールで照合しています` | apps/web/src/features/proofread/useAutoProofread.ts:82 |

## features/review

146 件（111 行）

| 文字列 | 場所 |
| --- | --- |
| `ファイルを添付` | apps/web/src/features/review/AttachFileButton.tsx:26,33 |
| `閉じる` | apps/web/src/features/review/CommentAttachments.tsx:184 |
| `${shown.name} をダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:201 |
| `ダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:201 |
| `${f.name} をダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:256,302 |
| `コメント` | apps/web/src/features/review/ComposePopover.tsx:68 |
| `改善案には理由も添えて` | apps/web/src/features/review/ComposePopover.tsx:212 |
| `投稿` | apps/web/src/features/review/ComposePopover.tsx:229 |
| `${item.name} をやり直す` | apps/web/src/features/review/PendingCommentFiles.tsx:59 |
| `${item.name} を取り除く` | apps/web/src/features/review/PendingCommentFiles.tsx:66 |
| `返信` | apps/web/src/features/review/ReplyComposer.tsx:67,68 |
| `返信を送る` | apps/web/src/features/review/ReplyComposer.tsx:78 |
| `キャンセル` | apps/web/src/features/review/RichCommentEditor.tsx:316 |
| `メンション` | apps/web/src/features/review/RichCommentEditor.tsx:325,331 |
| `書式` | apps/web/src/features/review/RichCommentEditor.tsx:338,348,538 |
| `メンションの候補 ${hits.length} 件。上下で選び Enter で確定` | apps/web/src/features/review/RichCommentEditor.tsx:438 |
| `メンションする人` | apps/web/src/features/review/RichCommentEditor.tsx:440 |
| `グループ・${…} 人` | apps/web/src/features/review/RichCommentEditor.tsx:457 |
| `太字` | apps/web/src/features/review/RichCommentEditor.tsx:478 |
| `斜体` | apps/web/src/features/review/RichCommentEditor.tsx:484 |
| `取り消し線` | apps/web/src/features/review/RichCommentEditor.tsx:490 |
| `リンク` | apps/web/src/features/review/RichCommentEditor.tsx:493 |
| `箇条書き` | apps/web/src/features/review/RichCommentEditor.tsx:497 |
| `番号つきリスト` | apps/web/src/features/review/RichCommentEditor.tsx:503 |
| `引用` | apps/web/src/features/review/RichCommentEditor.tsx:509 |
| `リンクの宛先` | apps/web/src/features/review/RichCommentEditor.tsx:608 |
| `リンクを付ける` | apps/web/src/features/review/RichCommentEditor.tsx:626 |
| `リンクを外す` | apps/web/src/features/review/RichCommentEditor.tsx:635 |
| `閉じる` | apps/web/src/features/review/RichCommentEditor.tsx:644 |
| `入力欄を読み込んでいます` | apps/web/src/features/review/RichCommentField.tsx:75 |
| `コメント${…} ${…}` | apps/web/src/features/review/ThreadCard.tsx:76 |
| `コメント ${index} の時刻 ${…} を再生位置にする` | apps/web/src/features/review/ThreadCard.tsx:102 |
| `コメント ${index} の要素を表示（${…} で付けたコメント）` | apps/web/src/features/review/ThreadCard.tsx:104 |
| `コメント ${index} のフレームを表示` | apps/web/src/features/review/ThreadCard.tsx:106 |
| `コメント ${index} の位置を表示` | apps/web/src/features/review/ThreadCard.tsx:107 |
| `解決済みにする` | apps/web/src/features/review/ThreadCard.tsx:126 |
| `返信 ${t.replyCount} 件。スレッドを開く${…}` | apps/web/src/features/review/ThreadCard.tsx:211 |
| `（未読）` | apps/web/src/features/review/ThreadCard.tsx:211,212 |
| `スレッドを開く${…}` | apps/web/src/features/review/ThreadCard.tsx:212 |
| `ほか ${hidden} 件の返信` | apps/web/src/features/review/ThreadCard.tsx:220 |
| `返信` | apps/web/src/features/review/ThreadCard.tsx:222 |
| `・自動判定` | apps/web/src/features/review/ThreadMeta.tsx:43 |
| `位置が外れました（要素が見つかりません）` | apps/web/src/features/review/ThreadMeta.tsx:48 |
| `文字で見つけた位置に出しています` | apps/web/src/features/review/ThreadMeta.tsx:52 |
| `Figma で開く` | apps/web/src/features/review/ThreadMeta.tsx:68 |
| `要確認` | apps/web/src/features/review/ThreadMeta.tsx:71 |
| `画像から読み取り` | apps/web/src/features/review/ThreadMeta.tsx:73 |
| `前版から持ち越し` | apps/web/src/features/review/ThreadMeta.tsx:88 |
| `前版の位置` | apps/web/src/features/review/ThreadMeta.tsx:92 |
| `担当 ${t.assignee.name}` | apps/web/src/features/review/ThreadMeta.tsx:95 |
| `不採用にする` | apps/web/src/features/review/ThreadPanel.tsx:36,168,570 |
| `次版へ持ち越す` | apps/web/src/features/review/ThreadPanel.tsx:36,169,576 |
| `不採用の` | apps/web/src/features/review/ThreadPanel.tsx:37 |
| `持ち越しの` | apps/web/src/features/review/ThreadPanel.tsx:37 |
| `指摘に変更` | apps/web/src/features/review/ThreadPanel.tsx:40 |
| `相談に変更` | apps/web/src/features/review/ThreadPanel.tsx:41 |
| `メッセージに変更` | apps/web/src/features/review/ThreadPanel.tsx:42 |
| `担当者を指定` | apps/web/src/features/review/ThreadPanel.tsx:173,582,758 |
| `訂正` | apps/web/src/features/review/ThreadPanel.tsx:181,588,838,954 |
| `位置を変更` | apps/web/src/features/review/ThreadPanel.tsx:184,594,767 |
| `削除` | apps/web/src/features/review/ThreadPanel.tsx:187,553,606,839,960,981 |
| `コメント ${index} の時刻 ${…} を再生位置にする` | apps/web/src/features/review/ThreadPanel.tsx:262 |
| `コメント ${index} の要素を表示（${…} で付けたコメント）` | apps/web/src/features/review/ThreadPanel.tsx:264 |
| `コメント ${index} のフレームを表示` | apps/web/src/features/review/ThreadPanel.tsx:266 |
| `コメント ${index} の位置を表示` | apps/web/src/features/review/ThreadPanel.tsx:267 |
| `コメント${…}のスレッド` | apps/web/src/features/review/ThreadPanel.tsx:283 |
| `コメントの一覧へ戻る` | apps/web/src/features/review/ThreadPanel.tsx:297 |
| `スレッドを閉じる` | apps/web/src/features/review/ThreadPanel.tsx:304 |
| `コメント${…}` | apps/web/src/features/review/ThreadPanel.tsx:321 |
| `解決済みにする` | apps/web/src/features/review/ThreadPanel.tsx:326 |
| `その他の操作` | apps/web/src/features/review/ThreadPanel.tsx:337 |
| `位置を確認` | apps/web/src/features/review/ThreadPanel.tsx:391 |
| `本文の訂正` | apps/web/src/features/review/ThreadPanel.tsx:404,405,861,862 |
| `キャンセル` | apps/web/src/features/review/ThreadPanel.tsx:414,452,476,545,871,973 |
| `訂正を保存` | apps/web/src/features/review/ThreadPanel.tsx:416,873 |
| `${…}理由（${…}）` | apps/web/src/features/review/ThreadPanel.tsx:429 |
| `必須` | apps/web/src/features/review/ThreadPanel.tsx:429 |
| `任意` | apps/web/src/features/review/ThreadPanel.tsx:429 |
| `対応担当者` | apps/web/src/features/review/ThreadPanel.tsx:467 |
| `空にすると担当者を外します` | apps/web/src/features/review/ThreadPanel.tsx:468 |
| `担当者を設定` | apps/web/src/features/review/ThreadPanel.tsx:483 |
| `ここから未読` | apps/web/src/features/review/ThreadPanel.tsx:502 |
| `閉じる` | apps/web/src/features/review/ThreadPanel.tsx:536,965 |
| `コメントを削除しますか？` | apps/web/src/features/review/ThreadPanel.tsx:537 |
| `本文は見えなくなります。元に戻せません` | apps/web/src/features/review/ThreadPanel.tsx:539,968 |
| `返信 ${replyCount} 件も一括で削除します` | apps/web/src/features/review/ThreadPanel.tsx:540 |
| `コメントの操作` | apps/web/src/features/review/ThreadPanel.tsx:561 |
| `リアクションを付ける` | apps/web/src/features/review/ThreadPanel.tsx:694 |
| `判断` | apps/web/src/features/review/ThreadPanel.tsx:755 |
| `担当者を解除` | apps/web/src/features/review/ThreadPanel.tsx:759 |
| `本文を訂正（原文）` | apps/web/src/features/review/ThreadPanel.tsx:761 |
| `次版へ持ち越し` | apps/web/src/features/review/ThreadPanel.tsx:763 |
| `${…}に変更` | apps/web/src/features/review/ThreadPanel.tsx:765 |
| `性質` | apps/web/src/features/review/ThreadPanel.tsx:765 |
| `訂正済み` | apps/web/src/features/review/ThreadPanel.tsx:897 |
| `返信の操作` | apps/web/src/features/review/ThreadPanel.tsx:930,945 |
| `返信を削除しますか？` | apps/web/src/features/review/ThreadPanel.tsx:966 |
| `日` | apps/web/src/features/review/timeline.ts:10 |
| `月` | apps/web/src/features/review/timeline.ts:10 |
| `火` | apps/web/src/features/review/timeline.ts:10 |
| `水` | apps/web/src/features/review/timeline.ts:10 |
| `木` | apps/web/src/features/review/timeline.ts:10 |
| `金` | apps/web/src/features/review/timeline.ts:10 |
| `土` | apps/web/src/features/review/timeline.ts:10 |
| `今日` | apps/web/src/features/review/timeline.ts:19 |
| `昨日` | apps/web/src/features/review/timeline.ts:20 |
| `${…}月${…}日（${…}）` | apps/web/src/features/review/timeline.ts:22 |
| `${…}年${md}` | apps/web/src/features/review/timeline.ts:25 |
| `サインインし直してください` | apps/web/src/features/review/useCommentFileUploads.ts:173 |
| `${rt.file.name} を送れませんでした` | apps/web/src/features/review/useCommentFileUploads.ts:185 |
| `添付は 1 つのコメントに ${COMMENT_FILES_MAX} 件までです` | apps/web/src/features/review/useCommentFileUploads.ts:208 |

## features/social

170 件（154 行）

| 文字列 | 場所 |
| --- | --- |
| `投稿の下書きを読み込んでいます` | apps/web/src/features/social/PostEditor.tsx:97 |
| `${first.message}（ほか ${…} 件）` | apps/web/src/features/social/PostEditor.tsx:299 |
| `SNS アカウントが割り当てられていません。制作物の「情報」で選ぶと見た目がそろいます。` | apps/web/src/features/social/PostEditor.tsx:313 |
| `表記の検査をしていません。制作物の「編集」で表記統一のカテゴリを選んでください。` | apps/web/src/features/social/PostEditor.tsx:315 |
| `${firstError.message}（ほか ${…} 件）` | apps/web/src/features/social/PostEditor.tsx:354 |
| `${…} / ${…}（日本語 2・URL 23 の近似）` | apps/web/src/features/social/PostEditor.tsx:403 |
| `${…} / ${…} 文字・ハッシュタグ ${…} / ${…}` | apps/web/src/features/social/PostEditor.tsx:404 |
| `保存しています…` | apps/web/src/features/social/PostEditor.tsx:407 |
| `未保存の変更` | apps/web/src/features/social/PostEditor.tsx:409 |
| `保存できませんでした` | apps/web/src/features/social/PostEditor.tsx:411 |
| `他の人の変更があります。読み込み直してください` | apps/web/src/features/social/PostEditor.tsx:413 |
| `下書きを保存しました・${…}` | apps/web/src/features/social/PostEditor.tsx:415 |
| `まだ保存していません` | apps/web/src/features/social/PostEditor.tsx:416 |
| `投稿先` | apps/web/src/features/social/PostEditor.tsx:422 |
| `サービス` | apps/web/src/features/social/PostEditor.tsx:425 |
| `表示名` | apps/web/src/features/social/PostEditor.tsx:435 |
| `ユーザー名（@ なし）` | apps/web/src/features/social/PostEditor.tsx:444 |
| `本文` | apps/web/src/features/social/PostEditor.tsx:460 |
| `投稿する文章（ハッシュタグ・URL を含む）` | apps/web/src/features/social/PostEditor.tsx:462 |
| `本文の表記の確認箇所` | apps/web/src/features/social/PostEditor.tsx:472 |
| `「${f.suggestion}」に修正` | apps/web/src/features/social/PostEditor.tsx:477 |
| `修正` | apps/web/src/features/social/PostEditor.tsx:478 |
| `画像（${post.images.length}）` | apps/web/src/features/social/PostEditor.tsx:505 |
| `形式` | apps/web/src/features/social/PostEditor.tsx:508 |
| `画像を追加すると、並び順・代替テキスト・切り抜きを設定できます` | apps/web/src/features/social/PostEditor.tsx:522 |
| `画像` | apps/web/src/features/social/PostEditor.tsx:525 |
| `${…} 枚目の画像を読み込んでいます` | apps/web/src/features/social/PostEditor.tsx:536 |
| `${…} 枚目${…}` | apps/web/src/features/social/PostEditor.tsx:542 |
| `・この端末に無い画像です。選び直してください` | apps/web/src/features/social/PostEditor.tsx:543 |
| `代替テキスト` | apps/web/src/features/social/PostEditor.tsx:548 |
| `代替テキストを入力してください` | apps/web/src/features/social/PostEditor.tsx:551 |
| `画像の内容を短く書きます。画像の中の文字（日時・場所など）も書き、「〜の画像」で始めません（${…} / ${ALT_TEXT_GUIDE_MAX}）` | apps/web/src/features/social/PostEditor.tsx:553 |
| `切り抜き` | apps/web/src/features/social/PostEditor.tsx:561 |
| `元の比率` | apps/web/src/features/social/PostEditor.tsx:571 |
| `${…} 枚目を前へ移動` | apps/web/src/features/social/PostEditor.tsx:580 |
| `${…} 枚目を後ろへ移動` | apps/web/src/features/social/PostEditor.tsx:587 |
| `${…} 枚目を外す` | apps/web/src/features/social/PostEditor.tsx:594 |
| `画像を追加` | apps/web/src/features/social/PostEditor.tsx:619 |
| `制作物へ戻る` | apps/web/src/features/social/PostEditor.tsx:669 |
| `閲覧のみ（書けるのは版を提出できる人です）` | apps/web/src/features/social/PostEditor.tsx:684 |
| `版として提出` | apps/web/src/features/social/PostEditor.tsx:693,701 |
| `編集とプレビュー` | apps/web/src/features/social/PostEditor.tsx:714 |
| `編集` | apps/web/src/features/social/PostEditor.tsx:718 |
| `プレビュー` | apps/web/src/features/social/PostEditor.tsx:719 |
| `本文` | apps/web/src/features/social/PostReview.tsx:198 |
| `${…} 枚目の画像` | apps/web/src/features/social/PostReview.tsx:206 |
| `このコメントは本文に付いています。ストーリーズの表示には本文が出ません（本文の添付で確認できます）` | apps/web/src/features/social/PostReview.tsx:225 |
| `このコメントは ${…} 枚目の画像に付いています。X のプレビューは 4 枚までです` | apps/web/src/features/social/PostReview.tsx:228 |
| `投稿の記録を読めません` | apps/web/src/features/social/PostReview.tsx:241 |
| `（未設定）` | apps/web/src/features/social/PostReview.tsx:283 |
| `投稿を読み込んでいます` | apps/web/src/features/social/PostReview.tsx:315 |
| `投稿用に書き出す` | apps/web/src/features/social/PostReview.tsx:335 |
| `本文をコピーしました` | apps/web/src/features/social/PostReview.tsx:346 |
| `本文をコピー` | apps/web/src/features/social/PostReview.tsx:350 |
| `ZIP で保存` | apps/web/src/features/social/PostReview.tsx:354 |
| `シルバー` | apps/web/src/features/social/preview/devices.ts:40,45 |
| `コズミックオレンジ` | apps/web/src/features/social/preview/devices.ts:41 |
| `ディープブルー` | apps/web/src/features/social/preview/devices.ts:42 |
| `ブラック` | apps/web/src/features/social/preview/devices.ts:46,57,103 |
| `バーガンディ` | apps/web/src/features/social/preview/devices.ts:47 |
| `グレイシャー` | apps/web/src/features/social/preview/devices.ts:48 |
| `ブラックチタニウム` | apps/web/src/features/social/preview/devices.ts:51 |
| `ホワイトチタニウム` | apps/web/src/features/social/preview/devices.ts:52 |
| `ナチュラルチタニウム` | apps/web/src/features/social/preview/devices.ts:53 |
| `デザートチタニウム` | apps/web/src/features/social/preview/devices.ts:54 |
| `ホワイト` | apps/web/src/features/social/preview/devices.ts:58,104 |
| `ピンク` | apps/web/src/features/social/preview/devices.ts:59 |
| `ティール` | apps/web/src/features/social/preview/devices.ts:60 |
| `ウルトラマリン` | apps/web/src/features/social/preview/devices.ts:61 |
| `ラベンダー` | apps/web/src/features/social/preview/devices.ts:105 |
| `ミストブルー` | apps/web/src/features/social/preview/devices.ts:106 |
| `セージ` | apps/web/src/features/social/preview/devices.ts:107 |
| `スペースブラック` | apps/web/src/features/social/preview/devices.ts:148 |
| `クラウドホワイト` | apps/web/src/features/social/preview/devices.ts:149 |
| `ライトゴールド` | apps/web/src/features/social/preview/devices.ts:150 |
| `スカイブルー` | apps/web/src/features/social/preview/devices.ts:151 |
| `iPhone SE（第 3 世代）` | apps/web/src/features/social/preview/devices.ts:220 |
| `PC（ブラウザ）` | apps/web/src/features/social/preview/devices.ts:286 |
| `iPad（11 インチ）` | apps/web/src/features/social/preview/devices.ts:340 |
| `iPad Pro（13 インチ）` | apps/web/src/features/social/preview/devices.ts:341 |
| `${…} 枚目の画像にコメントを付ける。矢印キーで位置を動かし、Enter で始点、もう一度 Enter で終点（同じ場所ならピン）を決めます` | apps/web/src/features/social/preview/postMarks.tsx:431 |
| `コメント ${m.meta.index}（${…} 枚目の画像${…}）` | apps/web/src/features/social/preview/postMarks.tsx:448 |
| `のピン` | apps/web/src/features/social/preview/postMarks.tsx:448 |
| `の範囲` | apps/web/src/features/social/preview/postMarks.tsx:448 |
| `このコメントの位置は、プレビューの切り抜きの外です` | apps/web/src/features/social/preview/postMarks.tsx:540 |
| `カルーセル` | apps/web/src/features/social/preview/PostPreview.tsx:172,830 |
| `投稿の画像（左右に送る）` | apps/web/src/features/social/preview/PostPreview.tsx:173 |
| `スライド` | apps/web/src/features/social/preview/PostPreview.tsx:181 |
| `前の画像` | apps/web/src/features/social/preview/PostPreview.tsx:208,700 |
| `次の画像` | apps/web/src/features/social/preview/PostPreview.tsx:218,710 |
| `画像なし` | apps/web/src/features/social/preview/PostPreview.tsx:266 |
| `投稿の本文（Shift＋矢印キーで範囲を選んでコメント）` | apps/web/src/features/social/preview/PostPreview.tsx:427 |
| `コメント ${m.index}` | apps/web/src/features/social/preview/PostPreview.tsx:487 |
| `続きを読む` | apps/web/src/features/social/preview/PostPreview.tsx:512 |
| `${…}億` | apps/web/src/features/social/preview/PostPreview.tsx:544 |
| `${…}万` | apps/web/src/features/social/preview/PostPreview.tsx:545 |
| `プレビューの画面` | apps/web/src/features/social/preview/PostPreview.tsx:594,763,912 |
| `認証済み` | apps/web/src/features/social/preview/PostPreview.tsx:606,772 |
| `1分前` | apps/web/src/features/social/preview/PostPreview.tsx:639 |
| `ストーリーズ` | apps/web/src/features/social/preview/PostPreview.tsx:673 |
| `ストーリーズ（${…} / ${…}。左右に送る）` | apps/web/src/features/social/preview/PostPreview.tsx:674 |
| `1時間` | apps/web/src/features/social/preview/PostPreview.tsx:727 |
| `メッセージを送信` | apps/web/src/features/social/preview/PostPreview.tsx:735 |
| `安全領域（上 14%・下 20% は UI と重なる目安）` | apps/web/src/features/social/preview/PostPreview.tsx:740 |
| `上 14%: アカウント名・進行バー` | apps/web/src/features/social/preview/PostPreview.tsx:741 |
| `下 20%: 返信欄` | apps/web/src/features/social/preview/PostPreview.tsx:742 |
| `投稿` | apps/web/src/features/social/preview/PostPreview.tsx:788 |
| `フォロワー` | apps/web/src/features/social/preview/PostPreview.tsx:792 |
| `フォロー中` | apps/web/src/features/social/preview/PostPreview.tsx:796,910 |
| `プロフィールを編集` | apps/web/src/features/social/preview/PostPreview.tsx:803 |
| `プロフィールをシェア` | apps/web/src/features/social/preview/PostPreview.tsx:804 |
| `表示名` | apps/web/src/features/social/preview/PostPreview.tsx:852 |
| `認証済みアカウント` | apps/web/src/features/social/preview/PostPreview.tsx:857 |
| `· 1分` | apps/web/src/features/social/preview/PostPreview.tsx:862 |
| `おすすめ` | apps/web/src/features/social/preview/PostPreview.tsx:909 |
| `投稿のプレビュー（全画面）` | apps/web/src/features/social/preview/PostPreview.tsx:1156 |
| `全画面のプレビューを閉じる` | apps/web/src/features/social/preview/PostPreview.tsx:1184 |
| `投稿のプレビュー` | apps/web/src/features/social/preview/PostPreview.tsx:1220 |
| `プレビューの設定（機種・表示）` | apps/web/src/features/social/preview/PreviewSettings.tsx:73 |
| `機種` | apps/web/src/features/social/preview/PreviewSettings.tsx:80 |
| `本体の色` | apps/web/src/features/social/preview/PreviewSettings.tsx:92 |
| `機種を選ぶ` | apps/web/src/features/social/preview/PreviewSettings.tsx:140,143 |
| `機種: ${spec.label}` | apps/web/src/features/social/preview/PreviewSettings.tsx:159,164 |
| `本体の色: ${curColor.label}` | apps/web/src/features/social/preview/PreviewSettings.tsx:172,177 |
| `表示` | apps/web/src/features/social/preview/PreviewSettings.tsx:185 |
| `投稿で見る` | apps/web/src/features/social/preview/PreviewSettings.tsx:188 |
| `プロフィールで見る` | apps/web/src/features/social/preview/PreviewSettings.tsx:189 |
| `安全領域を表示` | apps/web/src/features/social/preview/PreviewSettings.tsx:203 |
| `全画面で見る` | apps/web/src/features/social/preview/PreviewSettings.tsx:212 |
| `投稿のプレビューに出すアカウントの見た目です（実際の SNS には接続しません）。制作物ごとに、その制作物の「情報」で使うアカウントを選びます。${SOCIAL_PROFILE_MAX} 件まで。` | apps/web/src/features/social/ProfilesAdmin.tsx:45 |
| `アカウントを追加` | apps/web/src/features/social/ProfilesAdmin.tsx:56 |
| `SNS アカウントを読み込んでいます` | apps/web/src/features/social/ProfilesAdmin.tsx:60 |
| `まだありません` | apps/web/src/features/social/ProfilesAdmin.tsx:62 |
| `SNS アカウント` | apps/web/src/features/social/ProfilesAdmin.tsx:64 |
| `認証バッジ` | apps/web/src/features/social/ProfilesAdmin.tsx:79,80 |
| `フォロワー ${…}` | apps/web/src/features/social/ProfilesAdmin.tsx:89 |
| `アカウントを保存しました` | apps/web/src/features/social/ProfilesAdmin.tsx:145 |
| `アカウントを追加しました` | apps/web/src/features/social/ProfilesAdmin.tsx:145 |
| `閉じる` | apps/web/src/features/social/ProfilesAdmin.tsx:154 |
| `SNS アカウントを追加` | apps/web/src/features/social/ProfilesAdmin.tsx:155 |
| `サービス` | apps/web/src/features/social/ProfilesAdmin.tsx:161 |
| `アイコン` | apps/web/src/features/social/ProfilesAdmin.tsx:169 |
| `アイコンの画像を選択` | apps/web/src/features/social/ProfilesAdmin.tsx:175 |
| `表示名` | apps/web/src/features/social/ProfilesAdmin.tsx:194 |
| `ユーザー名（@ なし）` | apps/web/src/features/social/ProfilesAdmin.tsx:197 |
| `自己紹介` | apps/web/src/features/social/ProfilesAdmin.tsx:204 |
| `フォロワー数` | apps/web/src/features/social/ProfilesAdmin.tsx:207 |
| `0 以上の整数` | apps/web/src/features/social/ProfilesAdmin.tsx:207 |
| `認証バッジを付ける` | apps/web/src/features/social/ProfilesAdmin.tsx:214 |
| `アカウントを削除しました` | apps/web/src/features/social/ProfilesAdmin.tsx:222 |
| `このアカウントを削除` | apps/web/src/features/social/ProfilesAdmin.tsx:230 |
| `キャンセル` | apps/web/src/features/social/ProfilesAdmin.tsx:237 |
| `保存` | apps/web/src/features/social/ProfilesAdmin.tsx:244 |
| `追加` | apps/web/src/features/social/ProfilesAdmin.tsx:244 |

## features/team

84 件（74 行）

| 文字列 | 場所 |
| --- | --- |
| `「${removing.name}」を削除しました` | apps/web/src/features/team/GroupsAdmin.tsx:50 |
| `編集` | apps/web/src/features/team/GroupsAdmin.tsx:65 |
| `上へ` | apps/web/src/features/team/GroupsAdmin.tsx:68 |
| `下へ` | apps/web/src/features/team/GroupsAdmin.tsx:74 |
| `削除` | apps/web/src/features/team/GroupsAdmin.tsx:78,205 |
| `「${g.name}」の操作` | apps/web/src/features/team/GroupsAdmin.tsx:86 |
| `グループを作成` | apps/web/src/features/team/GroupsAdmin.tsx:111,147 |
| `校正者の割り当てでグループを選ぶと、所属する人を一括で加えます。コメントで「@グループ名」と書くと、所属する人のうち制作物を見られる人に通知します。` | apps/web/src/features/team/GroupsAdmin.tsx:115 |
| `グループを読み込んでいます` | apps/web/src/features/team/GroupsAdmin.tsx:118 |
| `まだグループがありません。「グループを作成」から作成できます` | apps/web/src/features/team/GroupsAdmin.tsx:120 |
| `グループ` | apps/web/src/features/team/GroupsAdmin.tsx:122 |
| `所属 ${g.memberIds.length} 人` | apps/web/src/features/team/GroupsAdmin.tsx:127 |
| `閉じる` | apps/web/src/features/team/GroupsAdmin.tsx:144,188 |
| `グループを編集` | apps/web/src/features/team/GroupsAdmin.tsx:147 |
| `グループの名前` | apps/web/src/features/team/GroupsAdmin.tsx:150 |
| `メンションでは「@名前」と書きます（「@」は使えません）` | apps/web/src/features/team/GroupsAdmin.tsx:151 |
| `こうせいはん` | apps/web/src/features/team/GroupsAdmin.tsx:158 |
| `所属する人` | apps/web/src/features/team/GroupsAdmin.tsx:167 |
| `${MEMBER_GROUP_MEMBER_MAX} 人まで` | apps/web/src/features/team/GroupsAdmin.tsx:168 |
| `キャンセル` | apps/web/src/features/team/GroupsAdmin.tsx:176,198 |
| `保存` | apps/web/src/features/team/GroupsAdmin.tsx:183 |
| `「${removing?.name}」を削除しますか？` | apps/web/src/features/team/GroupsAdmin.tsx:189 |
| `グループを削除します。割り当て済みの校正者と、これまでのメンションの通知はそのまま残ります。` | apps/web/src/features/team/GroupsAdmin.tsx:192 |
| `「${removing.name}」を削除しました` | apps/web/src/features/team/TeamsAdmin.tsx:95 |
| `担当を追加` | apps/web/src/features/team/TeamsAdmin.tsx:127 |
| `編集` | apps/web/src/features/team/TeamsAdmin.tsx:134 |
| `上へ` | apps/web/src/features/team/TeamsAdmin.tsx:139 |
| `下へ` | apps/web/src/features/team/TeamsAdmin.tsx:145 |
| `削除` | apps/web/src/features/team/TeamsAdmin.tsx:149,342 |
| `「${t.name}」の操作` | apps/web/src/features/team/TeamsAdmin.tsx:157 |
| `担当 ${…}` | apps/web/src/features/team/TeamsAdmin.tsx:186 |
| `所属 ${t.memberIds.length} 人` | apps/web/src/features/team/TeamsAdmin.tsx:187 |
| `局を追加` | apps/web/src/features/team/TeamsAdmin.tsx:197,256 |
| `CSV で取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:201 |
| `雛形を書き出す` | apps/web/src/features/team/TeamsAdmin.tsx:205 |
| `制作物には主管担当と制作担当（1 つずつ）・関係担当を選べます。項目は委員会の「担当」DB と同じ（局のコード・絵文字・所属する人）` | apps/web/src/features/team/TeamsAdmin.tsx:209 |
| `担当を読み込んでいます` | apps/web/src/features/team/TeamsAdmin.tsx:213 |
| `まだ局がありません。「局を追加」か CSV で作成できます` | apps/web/src/features/team/TeamsAdmin.tsx:215 |
| `閉じる` | apps/web/src/features/team/TeamsAdmin.tsx:251,323,449 |
| `担当を追加（${edit.bureau.name}）` | apps/web/src/features/team/TeamsAdmin.tsx:258 |
| `局を編集` | apps/web/src/features/team/TeamsAdmin.tsx:260 |
| `担当を編集` | apps/web/src/features/team/TeamsAdmin.tsx:261 |
| `局の名前` | apps/web/src/features/team/TeamsAdmin.tsx:264 |
| `担当の名前` | apps/web/src/features/team/TeamsAdmin.tsx:264 |
| `局のコード` | apps/web/src/features/team/TeamsAdmin.tsx:278 |
| `Notion の「局」の選択肢` | apps/web/src/features/team/TeamsAdmin.tsx:278 |
| `なし` | apps/web/src/features/team/TeamsAdmin.tsx:283 |
| `絵文字` | apps/web/src/features/team/TeamsAdmin.tsx:292 |
| `所属する人（ユーザ）` | apps/web/src/features/team/TeamsAdmin.tsx:302 |
| `所属する人は、この担当が主管担当・制作担当・関係担当の制作物を（非公開でも）見られます` | apps/web/src/features/team/TeamsAdmin.tsx:303 |
| `キャンセル` | apps/web/src/features/team/TeamsAdmin.tsx:311,335,538 |
| `保存` | apps/web/src/features/team/TeamsAdmin.tsx:318 |
| `「${removing?.name}」を削除しますか？` | apps/web/src/features/team/TeamsAdmin.tsx:324 |
| `局を削除します。担当が残っている局は削除できません。` | apps/web/src/features/team/TeamsAdmin.tsx:328 |
| `担当を削除します。制作物が使っている担当は削除できません。` | apps/web/src/features/team/TeamsAdmin.tsx:329 |
| `局と担当.csv` | apps/web/src/features/team/TeamsAdmin.tsx:361 |
| `500 KB までの CSV を選んでください` | apps/web/src/features/team/TeamsAdmin.tsx:418 |
| `${r.created} 件を追加しました${…}` | apps/web/src/features/team/TeamsAdmin.tsx:439 |
| `（既にある ${r.existing} 件はそのまま）` | apps/web/src/features/team/TeamsAdmin.tsx:439 |
| `CSV で局と担当を取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:450 |
| `列は委員会の担当 DB の項目名と同じ（局・担当名・付番・絵文字・ユーザ）。局は名前かコード（PR・JIM など）で 1 つ書き、担当を空にすると局だけを作成します。既にある局・担当は作成しません。` | apps/web/src/features/team/TeamsAdmin.tsx:453 |
| `CSV を選択` | apps/web/src/features/team/TeamsAdmin.tsx:467 |
| `所属する人を照合しています` | apps/web/src/features/team/TeamsAdmin.tsx:474 |
| `${e.line} 行目: ${e.message}` | apps/web/src/features/team/TeamsAdmin.tsx:483 |
| `新規作成: ${plan.create.length} 件・既にある: ${plan.existing} 件` | apps/web/src/features/team/TeamsAdmin.tsx:489 |
| `新規作成する局と担当` | apps/web/src/features/team/TeamsAdmin.tsx:492 |
| `所属 ${c.memberIds.length} 人` | apps/web/src/features/team/TeamsAdmin.tsx:502 |
| `確認してほしいこと` | apps/web/src/features/team/TeamsAdmin.tsx:510 |
| `${r.line} 行目` | apps/web/src/features/team/TeamsAdmin.tsx:516 |
| `「${m.key}」${…}（所属に入れません）` | apps/web/src/features/team/TeamsAdmin.tsx:524 |
| `に当たる人が複数います` | apps/web/src/features/team/TeamsAdmin.tsx:524 |
| `が見つかりません` | apps/web/src/features/team/TeamsAdmin.tsx:524 |
| `${plan.create.length} 件を取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:545 |
| `取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:545 |

## features/upload

81 件（78 行）

| 文字列 | 場所 |
| --- | --- |
| `Figma 連携が未設定です` | apps/web/src/features/upload/submissionFlow.ts:183 |
| `Figma から取り込めませんでした` | apps/web/src/features/upload/submissionFlow.ts:205 |
| `ファイルを確認できませんでした` | apps/web/src/features/upload/submissionFlow.ts:229 |
| `まだ確認できていないファイルがあります` | apps/web/src/features/upload/submissionFlow.ts:250 |
| `PDF・画像・Illustrator（.ai）・InDesign（.indd）` | apps/web/src/features/upload/SubmitDialog.tsx:78 |
| `動画` | apps/web/src/features/upload/SubmitDialog.tsx:85 |
| `${failed} 件が失敗しました。失敗したファイルだけ再アップロードしてから確定してください（旧版の受付は維持されています）` | apps/web/src/features/upload/SubmitDialog.tsx:214 |
| `${input.noun} のファイルだけ出せます` | apps/web/src/features/upload/SubmitDialog.tsx:248 |
| `校正期限を入力してください` | apps/web/src/features/upload/SubmitDialog.tsx:279 |
| `校正期限が過ぎています。今より後の日時にしてください` | apps/web/src/features/upload/SubmitDialog.tsx:281 |
| `サインインの有効期限が切れました。もう一度サインインしてください。` | apps/web/src/features/upload/SubmitDialog.tsx:283 |
| `サイトの URL を https:// から入れてください` | apps/web/src/features/upload/SubmitDialog.tsx:285 |
| `Figma のフレームの URL を入れてください` | apps/web/src/features/upload/SubmitDialog.tsx:287 |
| `${…} 【補足】 ${…}` | apps/web/src/features/upload/SubmitDialog.tsx:381 |
| `提出する` | apps/web/src/features/upload/SubmitDialog.tsx:418 |
| `アップロードを開始` | apps/web/src/features/upload/SubmitDialog.tsx:418 |
| `閉じる` | apps/web/src/features/upload/SubmitDialog.tsx:446 |
| `版を提出` | apps/web/src/features/upload/SubmitDialog.tsx:447 |
| `${accepting.label} が ${…}受付中。確定した時点で受付が終了します。` | apps/web/src/features/upload/SubmitDialog.tsx:451 |
| `読み込んでいます` | apps/web/src/features/upload/SubmitDialog.tsx:456 |
| `サイトの URL` | apps/web/src/features/upload/SubmitDialog.tsx:461 |
| `校正者は表示したサイトの上で、要素を選んでコメントします` | apps/web/src/features/upload/SubmitDialog.tsx:463 |
| `Figma のフレームの URL（1 行に 1 つ）` | apps/web/src/features/upload/SubmitDialog.tsx:478 |
| `Figma 連携が未設定のため、URL は外部リンクとして付きます（埋め込み表示とフレーム単位のコメント）` | apps/web/src/features/upload/SubmitDialog.tsx:482 |
| `フレームを選んで「リンクをコピー」（…?node-id=1-2）。提出時に画像として取り込みます` | apps/web/src/features/upload/SubmitDialog.tsx:483 |
| `${figmaFrames.length} 件の URL${…}${…}` | apps/web/src/features/upload/SubmitDialog.tsx:495 |
| `・${figmaImports.length} 件を画像として取り込みます` | apps/web/src/features/upload/SubmitDialog.tsx:497 |
| `・ノード ID の無い URL はファイル全体の埋め込み表示だけです` | apps/web/src/features/upload/SubmitDialog.tsx:500 |
| `${input.noun} をここにドロップするか、` | apps/web/src/features/upload/SubmitDialog.tsx:522 |
| `ここにファイルをドロップするか、` | apps/web/src/features/upload/SubmitDialog.tsx:523 |
| `選択` | apps/web/src/features/upload/SubmitDialog.tsx:526 |
| `ファイルを選択` | apps/web/src/features/upload/SubmitDialog.tsx:531 |
| `紙面に表示（コメントはこのファイルに）` | apps/web/src/features/upload/SubmitDialog.tsx:543 |
| `${…}（ダウンロード用）` | apps/web/src/features/upload/SubmitDialog.tsx:544 |
| `${f.name} を外す` | apps/web/src/features/upload/SubmitDialog.tsx:548 |
| `Illustrator・InDesign のファイルは紙面に出せません（PDF 互換の .ai を除く）。校正に使う書き出した PDF か画像も一緒に出してください。` | apps/web/src/features/upload/SubmitDialog.tsx:559 |
| `版の種別` | apps/web/src/features/upload/SubmitDialog.tsx:566 |
| `通常版（第${…}版）` | apps/web/src/features/upload/SubmitDialog.tsx:569 |
| `0版（ラフ）${…}` | apps/web/src/features/upload/SubmitDialog.tsx:572 |
| `・通常版提出後は不可` | apps/web/src/features/upload/SubmitDialog.tsx:572 |
| `・再提出` | apps/web/src/features/upload/SubmitDialog.tsx:572 |
| `校正期限` | apps/web/src/features/upload/SubmitDialog.tsx:577 |
| `代理提出の理由` | apps/web/src/features/upload/SubmitDialog.tsx:586 |
| `主管による代理提出です。理由は版の履歴に記録します` | apps/web/src/features/upload/SubmitDialog.tsx:588 |
| `この案の意図` | apps/web/src/features/upload/SubmitDialog.tsx:593 |
| `変更点とその理由` | apps/web/src/features/upload/SubmitDialog.tsx:593 |
| `意識したこと・この表現にした理由など` | apps/web/src/features/upload/SubmitDialog.tsx:599 |
| `どこを変更したか・なぜ変更したか・この表現にした理由など` | apps/web/src/features/upload/SubmitDialog.tsx:600 |
| `今回見てほしい点` | apps/web/src/features/upload/SubmitDialog.tsx:604 |
| `まだ見てほしい点` | apps/web/src/features/upload/SubmitDialog.tsx:604 |
| `迷っていること・判断したいことなど` | apps/web/src/features/upload/SubmitDialog.tsx:610 |
| `変更で生まれた新たな迷い・まだ見てほしい点など` | apps/web/src/features/upload/SubmitDialog.tsx:611 |
| `提出前の確認` | apps/web/src/features/upload/SubmitDialog.tsx:616,618 |
| `この版の申告` | apps/web/src/features/upload/SubmitDialog.tsx:635,636 |
| `詳細（${…}専門確認${…}）` | apps/web/src/features/upload/SubmitDialog.tsx:650 |
| `補足・` | apps/web/src/features/upload/SubmitDialog.tsx:650 |
| `${requiredCount} 件` | apps/web/src/features/upload/SubmitDialog.tsx:651 |
| `補足（必要な場合のみ）` | apps/web/src/features/upload/SubmitDialog.tsx:655 |
| `リファレンス・未確定や未調整の部分・変更できない条件など` | apps/web/src/features/upload/SubmitDialog.tsx:659 |
| `外部リンク（任意）` | apps/web/src/features/upload/SubmitDialog.tsx:664 |
| `専門確認を依頼する` | apps/web/src/features/upload/SubmitDialog.tsx:673 |
| `担当者（任意）` | apps/web/src/features/upload/SubmitDialog.tsx:686 |
| `アップロード` | apps/web/src/features/upload/SubmitDialog.tsx:706 |
| `失敗: ${it.error}` | apps/web/src/features/upload/SubmitDialog.tsx:714 |
| `${it.fileName} の転送` | apps/web/src/features/upload/SubmitDialog.tsx:721 |
| `待機` | apps/web/src/features/upload/SubmitDialog.tsx:739 |
| `圧縮しています` | apps/web/src/features/upload/SubmitDialog.tsx:742,782 |
| `Figma から取り込み中` | apps/web/src/features/upload/SubmitDialog.tsx:744 |
| `転送中` | apps/web/src/features/upload/SubmitDialog.tsx:745 |
| `確認済み` | apps/web/src/features/upload/SubmitDialog.tsx:746 |
| `失敗` | apps/web/src/features/upload/SubmitDialog.tsx:747 |
| `再取り込み` | apps/web/src/features/upload/SubmitDialog.tsx:760 |
| `再アップロード` | apps/web/src/features/upload/SubmitDialog.tsx:760 |
| `確定処理中` | apps/web/src/features/upload/SubmitDialog.tsx:767 |
| `必須: ${…}` | apps/web/src/features/upload/SubmitDialog.tsx:774 |
| `キャンセルして戻る` | apps/web/src/features/upload/SubmitDialog.tsx:778 |
| `キャンセル` | apps/web/src/features/upload/SubmitDialog.tsx:778 |
| `提出を確定する` | apps/web/src/features/upload/SubmitDialog.tsx:790 |

## features/work

144 件（139 行）

| 文字列 | 場所 |
| --- | --- |
| `閲覧権限を読み込んでいます` | apps/web/src/features/work/AclPanel.tsx:60 |
| `通常の制作物は委員なら誰でも見られます。ここで付けるのは、非公開・取扱注意の制作物を見られる人（関係者と担当の所属する人には自動で付きます）と、校正・編集・管理の権限です` | apps/web/src/features/work/AclPanel.tsx:66 |
| `個人の許可はありません` | apps/web/src/features/work/AclPanel.tsx:70 |
| `個人の許可` | apps/web/src/features/work/AclPanel.tsx:72 |
| `${name} の権限を変更・外す` | apps/web/src/features/work/AclPanel.tsx:92 |
| `権限` | apps/web/src/features/work/AclPanel.tsx:99,131 |
| `外す` | apps/web/src/features/work/AclPanel.tsx:113 |
| `ユーザーを追加` | apps/web/src/features/work/AclPanel.tsx:125 |
| `追加` | apps/web/src/features/work/AclPanel.tsx:147 |
| `変更履歴` | apps/web/src/features/work/AclPanel.tsx:159 |
| `閲覧権限の変更履歴` | apps/web/src/features/work/AclPanel.tsx:160 |
| `追加 ${g.granter?.name} ${…}${…}` | apps/web/src/features/work/AclPanel.tsx:172 |
| `・外した ${…} ${…}` | apps/web/src/features/work/AclPanel.tsx:174 |
| `校了者` | apps/web/src/features/work/ApproverFields.tsx:30 |
| `校了とみなす人数` | apps/web/src/features/work/ApproverFields.tsx:44 |
| `1〜${ids.length} 人` | apps/web/src/features/work/ApproverFields.tsx:44 |
| `${first.name} ほか ${rest.length} 人` | apps/web/src/features/work/ApproversCell.tsx:32 |
| `校了 ${w.approvalDeclared}/${w.approvalQuorum} 人` | apps/web/src/features/work/ApproversCell.tsx:44 |
| `${w.approvalQuorum} 人で校了` | apps/web/src/features/work/ApproversCell.tsx:46 |
| `${w.title} の校了者を選ぶ（いま: ${…}）` | apps/web/src/features/work/ApproversCell.tsx:61 |
| `なし` | apps/web/src/features/work/ApproversCell.tsx:61 |
| `閉じる` | apps/web/src/features/work/ApproversCell.tsx:112 |
| `校了者を選ぶ` | apps/web/src/features/work/ApproversCell.tsx:113 |
| `キャンセル` | apps/web/src/features/work/ApproversCell.tsx:131 |
| `保存` | apps/web/src/features/work/ApproversCell.tsx:138 |
| `閉じる` | apps/web/src/features/work/EditWorkDialog.tsx:72 |
| `制作物を編集` | apps/web/src/features/work/EditWorkDialog.tsx:73 |
| `キャンセル` | apps/web/src/features/work/EditWorkDialog.tsx:84 |
| `保存` | apps/web/src/features/work/EditWorkDialog.tsx:91 |
| `制作物の集計_${…}.csv` | apps/web/src/features/work/ExportStatsDialog.tsx:30 |
| `${rows.length} 件の制作物を書き出しました` | apps/web/src/features/work/ExportStatsDialog.tsx:33 |
| `閉じる` | apps/web/src/features/work/ExportStatsDialog.tsx:39 |
| `集計を CSV で書き出す` | apps/web/src/features/work/ExportStatsDialog.tsx:40 |
| `制作物ごとに、版の数・提出から校了までの日数・コメント数（版ごと）・不採用と持ち越しの件数と理由を書き出します。` | apps/web/src/features/work/ExportStatsDialog.tsx:43 |
| `担当でフィルター（なしならすべて）` | apps/web/src/features/work/ExportStatsDialog.tsx:45 |
| `キャンセル` | apps/web/src/features/work/ExportStatsDialog.tsx:50 |
| `書き出す` | apps/web/src/features/work/ExportStatsDialog.tsx:58 |
| `制作物の一括登録.csv` | apps/web/src/features/work/ImportWorksDialog.tsx:33 |
| `同名が複数` | apps/web/src/features/work/ImportWorksDialog.tsx:46 |
| `見つからない` | apps/web/src/features/work/ImportWorksDialog.tsx:46,72 |
| `同名の担当が複数` | apps/web/src/features/work/ImportWorksDialog.tsx:72 |
| `2 MB までの CSV を選んでください` | apps/web/src/features/work/ImportWorksDialog.tsx:138 |
| `${ids.length} 件の制作物を登録しました${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:170 |
| `（確認が必要な ${blocked} 行は登録していません）` | apps/web/src/features/work/ImportWorksDialog.tsx:170 |
| `登録できない行があったため、1 件も登録していません。CSV を直して読み込み直してください` | apps/web/src/features/work/ImportWorksDialog.tsx:177 |
| `閉じる` | apps/web/src/features/work/ImportWorksDialog.tsx:187 |
| `CSV で制作物を一括登録` | apps/web/src/features/work/ImportWorksDialog.tsx:188 |
| `1 行に 1 つの制作物を書いた CSV を選びます（雛形を書き出せます）。列の名前は委員会の制作物 DB の項目名と同じです: ${…}。 区分と媒体は小ジャンルから自動で入ります。人はメールアドレスかユーザー名（一度サインインした人）で書き、複数なら「;」か「,」で区切ります。担当（主管担当）・制作担当は 1 つ、関係担当は複数を、組織の局・担当を「PR › デザイン担当」のように（局はコードでも）書けます。校了者は 1 人です。登録する前に、内容と人の対応をこの表で確認できます。` | apps/web/src/features/work/ImportWorksDialog.tsx:191 |
| `（必須）` | apps/web/src/features/work/ImportWorksDialog.tsx:194 |
| `CSV を選択` | apps/web/src/features/work/ImportWorksDialog.tsx:212 |
| `雛形を書き出す` | apps/web/src/features/work/ImportWorksDialog.tsx:216 |
| `担当者と担当を照合しています` | apps/web/src/features/work/ImportWorksDialog.tsx:223 |
| `読み込んだ内容` | apps/web/src/features/work/ImportWorksDialog.tsx:228 |
| `行 ${preview.rows.length}` | apps/web/src/features/work/ImportWorksDialog.tsx:229 |
| `登録できる ${ready.length}` | apps/web/src/features/work/ImportWorksDialog.tsx:232 |
| `${…}確認が必要 ${blocked}` | apps/web/src/features/work/ImportWorksDialog.tsx:235 |
| `ファイルの問題` | apps/web/src/features/work/ImportWorksDialog.tsx:239 |
| `登録する制作物` | apps/web/src/features/work/ImportWorksDialog.tsx:249 |
| `${r.row.line} 行目` | apps/web/src/features/work/ImportWorksDialog.tsx:258 |
| `（題名なし）` | apps/web/src/features/work/ImportWorksDialog.tsx:260 |
| `区分なし` | apps/web/src/features/work/ImportWorksDialog.tsx:265 |
| `${…}・${…}・制作者 ${…}・主管 ${…}・担当 ${…}・制作担当 ${…}・校了者 ${…}${…}${…}・納期 ${…}${…}${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:266 |
| `媒体なし` | apps/web/src/features/work/ImportWorksDialog.tsx:266 |
| `（${r.row.approvalQuorum} 人で校了）` | apps/web/src/features/work/ImportWorksDialog.tsx:271 |
| `・関係者 ${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:273 |
| `・タグ ${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:275 |
| `ファイルの問題（上）を直してください` | apps/web/src/features/work/ImportWorksDialog.tsx:278 |
| `登録する` | apps/web/src/features/work/ImportWorksDialog.tsx:283,296 |
| `確認が必要` | apps/web/src/features/work/ImportWorksDialog.tsx:283 |
| `キャンセル` | apps/web/src/features/work/ImportWorksDialog.tsx:293 |
| `${ready.length} 件を登録する` | apps/web/src/features/work/ImportWorksDialog.tsx:296 |
| `閉じる` | apps/web/src/features/work/NewWorkDialog.tsx:49 |
| `制作物を登録` | apps/web/src/features/work/NewWorkDialog.tsx:50 |
| `キャンセル` | apps/web/src/features/work/NewWorkDialog.tsx:56 |
| `登録` | apps/web/src/features/work/NewWorkDialog.tsx:63 |
| `「${tag}」を追加しました` | apps/web/src/features/work/TagPicker.tsx:125 |
| `「${tag}」を外しました` | apps/web/src/features/work/TagPicker.tsx:129 |
| `「${last}」を外しました` | apps/web/src/features/work/TagPicker.tsx:167 |
| `タグ` | apps/web/src/features/work/TagPicker.tsx:179 |
| `選んだタグ` | apps/web/src/features/work/TagPicker.tsx:197 |
| `${t} を外す` | apps/web/src/features/work/TagPicker.tsx:204 |
| `タグを選ぶ・書く` | apps/web/src/features/work/TagPicker.tsx:228 |
| `タグの候補` | apps/web/src/features/work/TagPicker.tsx:249 |
| `「${row.label}」を作成` | apps/web/src/features/work/TagPicker.tsx:267 |
| `タグは ${WORK_TAG_MAX} 個までです` | apps/web/src/features/work/TagPicker.tsx:277 |
| `Notion のタグと同じ選択肢から選べます。ほかの語は書いて作成できます` | apps/web/src/features/work/TagPicker.tsx:283 |
| `なし` | apps/web/src/features/work/TeamSelect.tsx:58 |
| `${b.name}（局全体）` | apps/web/src/features/work/TeamSelect.tsx:62 |
| `未選択` | apps/web/src/features/work/WorkForm.tsx:225,332 |
| `基本` | apps/web/src/features/work/WorkForm.tsx:314 |
| `制作物名` | apps/web/src/features/work/WorkForm.tsx:315 |
| `目的・用途` | apps/web/src/features/work/WorkForm.tsx:323 |
| `大ジャンル` | apps/web/src/features/work/WorkForm.tsx:327 |
| `小ジャンル` | apps/web/src/features/work/WorkForm.tsx:340 |
| `選ぶと区分と媒体の既定が入ります` | apps/web/src/features/work/WorkForm.tsx:340 |
| `媒体` | apps/web/src/features/work/WorkForm.tsx:344 |
| `このアプリでの提出・紙面の扱い（PDF・画像・文章・SNS 投稿・動画・Web・Figma）` | apps/web/src/features/work/WorkForm.tsx:346 |
| `担当と人` | apps/web/src/features/work/WorkForm.tsx:360 |
| `担当（主管担当）` | apps/web/src/features/work/WorkForm.tsx:363 |
| `制作担当` | apps/web/src/features/work/WorkForm.tsx:368 |
| `1 つ（あとから変更できます）` | apps/web/src/features/work/WorkForm.tsx:369 |
| `関係担当` | apps/web/src/features/work/WorkForm.tsx:374 |
| `制作者` | apps/web/src/features/work/WorkForm.tsx:381 |
| `主管・制作統括` | apps/web/src/features/work/WorkForm.tsx:397 |
| `登録するあなたは自動で入ります` | apps/web/src/features/work/WorkForm.tsx:398 |
| `関係者` | apps/web/src/features/work/WorkForm.tsx:403 |
| `職責ではありません（提出・採否・校了はできません）。非公開・取扱注意の制作物でも見られます` | apps/web/src/features/work/WorkForm.tsx:404 |
| `日程と入稿` | apps/web/src/features/work/WorkForm.tsx:410 |
| `納期` | apps/web/src/features/work/WorkForm.tsx:413 |
| `入稿日・投稿日・印刷日` | apps/web/src/features/work/WorkForm.tsx:418 |
| `入稿あり（印刷所などへ入稿する制作物）` | apps/web/src/features/work/WorkForm.tsx:427 |
| `印刷する部数/枚数/個数` | apps/web/src/features/work/WorkForm.tsx:430 |
| `サイズ・尺` | apps/web/src/features/work/WorkForm.tsx:440 |
| `A4、1080×1350、30 秒 など` | apps/web/src/features/work/WorkForm.tsx:440 |
| `制作日数` | apps/web/src/features/work/WorkForm.tsx:447 |
| `詳細設定（制作物 ID・区分・機密区分${…}）` | apps/web/src/features/work/WorkForm.tsx:467 |
| `・SNS アカウント` | apps/web/src/features/work/WorkForm.tsx:468 |
| `制作物 ID` | apps/web/src/features/work/WorkForm.tsx:471 |
| `Notion の制作物 ID や過年度の ID` | apps/web/src/features/work/WorkForm.tsx:471 |
| `区分` | apps/web/src/features/work/WorkForm.tsx:475 |
| `小ジャンルから自動で入ります。必要なら書き換えられます` | apps/web/src/features/work/WorkForm.tsx:477 |
| `機密区分` | apps/web/src/features/work/WorkForm.tsx:487 |
| `通常は委員なら誰でも見られます。非公開・取扱注意は職責・関係者・担当の所属する人と、システム管理者が閲覧権限を付けた人だけ` | apps/web/src/features/work/WorkForm.tsx:488 |
| `通常` | apps/web/src/features/work/WorkForm.tsx:491 |
| `非公開・取扱注意` | apps/web/src/features/work/WorkForm.tsx:492 |
| `SNS アカウント` | apps/web/src/features/work/WorkForm.tsx:496 |
| `管理 › SNS アカウントで登録したもの` | apps/web/src/features/work/WorkForm.tsx:496 |
| `未設定` | apps/web/src/features/work/WorkForm.tsx:498 |
| `制作物一覧` | apps/web/src/features/work/WorksTable.tsx:83 |
| `題名` | apps/web/src/features/work/WorksTable.tsx:99 |
| `状態` | apps/web/src/features/work/WorksTable.tsx:100 |
| `版` | apps/web/src/features/work/WorksTable.tsx:101 |
| `校正の締切` | apps/web/src/features/work/WorksTable.tsx:102 |
| `納期` | apps/web/src/features/work/WorksTable.tsx:103 |
| `主管担当` | apps/web/src/features/work/WorksTable.tsx:104 |
| `制作担当` | apps/web/src/features/work/WorksTable.tsx:105 |
| `制作者` | apps/web/src/features/work/WorksTable.tsx:106 |
| `校了者` | apps/web/src/features/work/WorksTable.tsx:107 |
| `非公開` | apps/web/src/features/work/WorksTable.tsx:166,167 |

## features/workspace

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `${count} 件` | apps/web/src/features/workspace/parts.tsx:120 |

## features/writing

224 件（192 行）

| 文字列 | 場所 |
| --- | --- |
| `文章を書く` | apps/web/src/features/writing/authoring.ts:5 |
| `投稿を作成` | apps/web/src/features/writing/authoring.ts:6 |
| `文章エディタで開く` | apps/web/src/features/writing/EditorMismatch.tsx:18 |
| `投稿エディタで開く` | apps/web/src/features/writing/EditorMismatch.tsx:19 |
| `この制作物は SNS 投稿ではないため、投稿エディタでは編集できません。文章エディタで書いてください。` | apps/web/src/features/writing/EditorMismatch.tsx:25 |
| `この制作物は SNS 投稿のため、文章エディタでは編集できません。投稿エディタで作成してください。` | apps/web/src/features/writing/EditorMismatch.tsx:26 |
| `制作物に戻る` | apps/web/src/features/writing/EditorMismatch.tsx:61,130 |
| `この制作物には${…}の下書きが保存されています。${…}として書き始めると、その下書きは置き換えられます。` | apps/web/src/features/writing/EditorMismatch.tsx:116 |
| `下書きを置き換えて書き始める` | apps/web/src/features/writing/EditorMismatch.tsx:123 |
| `標準テキスト` | apps/web/src/features/writing/extensions.ts:107 |
| `見出し 1` | apps/web/src/features/writing/extensions.ts:108 |
| `見出し 2` | apps/web/src/features/writing/extensions.ts:109 |
| `見出し 3` | apps/web/src/features/writing/extensions.ts:110 |
| `既定（黒）` | apps/web/src/features/writing/extensions.ts:116 |
| `グレー` | apps/web/src/features/writing/extensions.ts:117 |
| `赤` | apps/web/src/features/writing/extensions.ts:118 |
| `オレンジ` | apps/web/src/features/writing/extensions.ts:119 |
| `緑` | apps/web/src/features/writing/extensions.ts:120,127 |
| `青` | apps/web/src/features/writing/extensions.ts:121,128 |
| `紫` | apps/web/src/features/writing/extensions.ts:122,130 |
| `なし` | apps/web/src/features/writing/extensions.ts:125 |
| `黄` | apps/web/src/features/writing/extensions.ts:126 |
| `ピンク` | apps/web/src/features/writing/extensions.ts:129 |
| `文字の書式` | apps/web/src/features/writing/MobileFormatBar.tsx:92,151 |
| `段落スタイル` | apps/web/src/features/writing/MobileFormatBar.tsx:94 |
| `太字` | apps/web/src/features/writing/MobileFormatBar.tsx:95 |
| `斜体` | apps/web/src/features/writing/MobileFormatBar.tsx:96 |
| `下線` | apps/web/src/features/writing/MobileFormatBar.tsx:97 |
| `取り消し線` | apps/web/src/features/writing/MobileFormatBar.tsx:98 |
| `文字の色` | apps/web/src/features/writing/MobileFormatBar.tsx:99 |
| `ハイライトの色` | apps/web/src/features/writing/MobileFormatBar.tsx:100 |
| `段落とリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:104,152 |
| `箇条書き` | apps/web/src/features/writing/MobileFormatBar.tsx:106 |
| `番号付きリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:107 |
| `チェックリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:108 |
| `インデント減` | apps/web/src/features/writing/MobileFormatBar.tsx:109 |
| `インデント増` | apps/web/src/features/writing/MobileFormatBar.tsx:110 |
| `中央揃え` | apps/web/src/features/writing/MobileFormatBar.tsx:111 |
| `挿入` | apps/web/src/features/writing/MobileFormatBar.tsx:117,165 |
| `リンク` | apps/web/src/features/writing/MobileFormatBar.tsx:119 |
| `表` | apps/web/src/features/writing/MobileFormatBar.tsx:120 |
| `区切り線` | apps/web/src/features/writing/MobileFormatBar.tsx:121 |
| `引用` | apps/web/src/features/writing/MobileFormatBar.tsx:122 |
| `書式` | apps/web/src/features/writing/MobileFormatBar.tsx:147 |
| `元に戻す` | apps/web/src/features/writing/MobileFormatBar.tsx:149 |
| `やり直す` | apps/web/src/features/writing/MobileFormatBar.tsx:150 |
| `その他` | apps/web/src/features/writing/MobileFormatBar.tsx:153 |
| `キーボードを閉じる` | apps/web/src/features/writing/MobileFormatBar.tsx:155 |
| `挿入を閉じる` | apps/web/src/features/writing/MobileFormatBar.tsx:165 |
| `閉じる` | apps/web/src/features/writing/WriteDialogs.tsx:38,109,193 |
| `リンクを編集` | apps/web/src/features/writing/WriteDialogs.tsx:39 |
| `リンクを挿入` | apps/web/src/features/writing/WriteDialogs.tsx:39,152 |
| `テキスト` | apps/web/src/features/writing/WriteDialogs.tsx:49 |
| `表示する文字` | apps/web/src/features/writing/WriteDialogs.tsx:53 |
| `https:// で始まる URL を入力してください` | apps/web/src/features/writing/WriteDialogs.tsx:60 |
| `空にして適用するとリンクを外します` | apps/web/src/features/writing/WriteDialogs.tsx:61 |
| `キャンセル` | apps/web/src/features/writing/WriteDialogs.tsx:74 |
| `適用` | apps/web/src/features/writing/WriteDialogs.tsx:77 |
| `単語数` | apps/web/src/features/writing/WriteDialogs.tsx:104 |
| `文字数` | apps/web/src/features/writing/WriteDialogs.tsx:105 |
| `文字数（空白を除く）` | apps/web/src/features/writing/WriteDialogs.tsx:106 |
| `文字カウント` | apps/web/src/features/writing/WriteDialogs.tsx:110,113,154 |
| `選択範囲 ${…}` | apps/web/src/features/writing/WriteDialogs.tsx:118 |
| `入力中に文字カウントを表示` | apps/web/src/features/writing/WriteDialogs.tsx:126,133 |
| `完了` | apps/web/src/features/writing/WriteDialogs.tsx:140,214 |
| `一般` | apps/web/src/features/writing/WriteDialogs.tsx:149 |
| `元に戻す / やり直す` | apps/web/src/features/writing/WriteDialogs.tsx:151 |
| `検索 / 検索と置換` | apps/web/src/features/writing/WriteDialogs.tsx:153 |
| `印刷` | apps/web/src/features/writing/WriteDialogs.tsx:155 |
| `ショートカット一覧` | apps/web/src/features/writing/WriteDialogs.tsx:156 |
| `文字書式` | apps/web/src/features/writing/WriteDialogs.tsx:160 |
| `太字 / 斜体 / 下線` | apps/web/src/features/writing/WriteDialogs.tsx:162 |
| `取り消し線` | apps/web/src/features/writing/WriteDialogs.tsx:163 |
| `上付き / 下付き` | apps/web/src/features/writing/WriteDialogs.tsx:164 |
| `書式をクリア` | apps/web/src/features/writing/WriteDialogs.tsx:165 |
| `段落書式` | apps/web/src/features/writing/WriteDialogs.tsx:169 |
| `標準テキスト` | apps/web/src/features/writing/WriteDialogs.tsx:171 |
| `見出し 1〜3` | apps/web/src/features/writing/WriteDialogs.tsx:172,181 |
| `左 / 中央 / 右 / 両端揃え` | apps/web/src/features/writing/WriteDialogs.tsx:173 |
| `番号付き / 箇条書き / チェックリスト` | apps/web/src/features/writing/WriteDialogs.tsx:174 |
| `インデント減 / 増（リスト）` | apps/web/src/features/writing/WriteDialogs.tsx:175 |
| `マークダウン（行頭で入力）` | apps/web/src/features/writing/WriteDialogs.tsx:179 |
| `箇条書き / 番号付き` | apps/web/src/features/writing/WriteDialogs.tsx:182 |
| `チェックリスト` | apps/web/src/features/writing/WriteDialogs.tsx:183 |
| `引用 / 区切り線` | apps/web/src/features/writing/WriteDialogs.tsx:184 |
| `太字 / 斜体 / 取り消し線` | apps/web/src/features/writing/WriteDialogs.tsx:185 |
| `**文字** / *文字* / ~~文字~~` | apps/web/src/features/writing/WriteDialogs.tsx:185 |
| `キーボード ショートカット` | apps/web/src/features/writing/WriteDialogs.tsx:194 |
| `概要` | apps/web/src/features/writing/WriteEditor.tsx:50,837 |
| `検索と置換` | apps/web/src/features/writing/WriteEditor.tsx:51,838 |
| `表記` | apps/web/src/features/writing/WriteEditor.tsx:52,839 |
| `コメント` | apps/web/src/features/writing/WriteEditor.tsx:53,840 |
| `原稿を読み込んでいます` | apps/web/src/features/writing/WriteEditor.tsx:68 |
| `共同原稿を読み込んでいます` | apps/web/src/features/writing/WriteEditor.tsx:115 |
| `ここに入力するか、# で見出し、- で箇条書き` | apps/web/src/features/writing/WriteEditor.tsx:252 |
| `本文` | apps/web/src/features/writing/WriteEditor.tsx:265 |
| `原稿を保存してから共同編集を開始してください` | apps/web/src/features/writing/WriteEditor.tsx:346 |
| `保存しています…` | apps/web/src/features/writing/WriteEditor.tsx:501 |
| `未保存の変更` | apps/web/src/features/writing/WriteEditor.tsx:503 |
| `保存できませんでした` | apps/web/src/features/writing/WriteEditor.tsx:505 |
| `他の人の変更があります` | apps/web/src/features/writing/WriteEditor.tsx:507,766 |
| `下書きを保存しました・${…}` | apps/web/src/features/writing/WriteEditor.tsx:509 |
| `まだ保存していません` | apps/web/src/features/writing/WriteEditor.tsx:510 |
| `サイドパネル` | apps/web/src/features/writing/WriteEditor.tsx:529,633,692,704 |
| `制作物へ戻る` | apps/web/src/features/writing/WriteEditor.tsx:552 |
| `閲覧のみ（書けるのは版を提出できる人です）` | apps/web/src/features/writing/WriteEditor.tsx:567 |
| `共同編集を開始` | apps/web/src/features/writing/WriteEditor.tsx:577 |
| `版として提出` | apps/web/src/features/writing/WriteEditor.tsx:584,592 |
| `${…} 文字` | apps/web/src/features/writing/WriteEditor.tsx:624 |
| `文字の色` | apps/web/src/features/writing/WriteEditor.tsx:661 |
| `ハイライトの色` | apps/web/src/features/writing/WriteEditor.tsx:667 |
| `閉じる` | apps/web/src/features/writing/WriteEditor.tsx:751 |
| `他の人が先に保存しました` | apps/web/src/features/writing/WriteEditor.tsx:752 |
| `${…} さんが ${…} に保存した内容があります。 この原稿では通常の保存を使用しています。` | apps/web/src/features/writing/WriteEditor.tsx:755 |
| `別の人` | apps/web/src/features/writing/WriteEditor.tsx:755 |
| `最新を読み込むまで、この画面の変更は保存されません。読み込むと、まだ保存していない変更は消えます。残したい文章は先にコピーしてください。` | apps/web/src/features/writing/WriteEditor.tsx:760 |
| `今は読み込まない` | apps/web/src/features/writing/WriteEditor.tsx:768 |
| `最新を読み込む` | apps/web/src/features/writing/WriteEditor.tsx:771,780 |
| `再試行` | apps/web/src/features/writing/WriteEditor.tsx:784 |
| `段落スタイル` | apps/web/src/features/writing/WriteEditor.tsx:802 |
| `書式をクリア` | apps/web/src/features/writing/WriteEditor.tsx:834 |
| `文字カウント` | apps/web/src/features/writing/WriteEditor.tsx:841 |
| `Markdown でダウンロード` | apps/web/src/features/writing/WriteEditor.tsx:842 |
| `その他` | apps/web/src/features/writing/WriteEditor.tsx:844 |
| `見出し（見出し 1〜3）を付けると、ここに表示されます` | apps/web/src/features/writing/WritePanels.tsx:54 |
| `ドキュメントの概要` | apps/web/src/features/writing/WritePanels.tsx:58 |
| `（空の見出し）` | apps/web/src/features/writing/WritePanels.tsx:66 |
| `検索` | apps/web/src/features/writing/WritePanels.tsx:113 |
| `語句` | apps/web/src/features/writing/WritePanels.tsx:126 |
| `${…} / ${n} 件` | apps/web/src/features/writing/WritePanels.tsx:131 |
| `見つかりません` | apps/web/src/features/writing/WritePanels.tsx:131 |
| `前へ（Shift+Enter）` | apps/web/src/features/writing/WritePanels.tsx:135 |
| `次へ（Enter）` | apps/web/src/features/writing/WritePanels.tsx:142 |
| `大文字と小文字を区別` | apps/web/src/features/writing/WritePanels.tsx:149 |
| `置換後の文字列` | apps/web/src/features/writing/WritePanels.tsx:152 |
| `置換` | apps/web/src/features/writing/WritePanels.tsx:161 |
| `${count} 件を置き換えました` | apps/web/src/features/writing/WritePanels.tsx:168 |
| `すべて置換` | apps/web/src/features/writing/WritePanels.tsx:171 |
| `まだ提出した版がありません` | apps/web/src/features/writing/WritePanels.tsx:209 |
| `${label} に未対応のコメントはありません` | apps/web/src/features/writing/WritePanels.tsx:211 |
| `${label} の未対応のコメント（押すと本文の該当箇所を選びます）` | apps/web/src/features/writing/WritePanels.tsx:224 |
| `直近の版のコメント` | apps/web/src/features/writing/WritePanels.tsx:226 |
| `・位置なし` | apps/web/src/features/writing/WritePanels.tsx:236 |
| `・本文に見つかりません（直し済みかもしれません）` | apps/web/src/features/writing/WritePanels.tsx:237 |
| `左揃え` | apps/web/src/features/writing/WriteToolbar.tsx:70 |
| `中央揃え` | apps/web/src/features/writing/WriteToolbar.tsx:71 |
| `右揃え` | apps/web/src/features/writing/WriteToolbar.tsx:72 |
| `両端揃え` | apps/web/src/features/writing/WriteToolbar.tsx:73 |
| `標準テキスト` | apps/web/src/features/writing/WriteToolbar.tsx:190 |
| `書式` | apps/web/src/features/writing/WriteToolbar.tsx:199 |
| `元に戻す` | apps/web/src/features/writing/WriteToolbar.tsx:202 |
| `やり直す` | apps/web/src/features/writing/WriteToolbar.tsx:210 |
| `段落スタイル: ${styleLabel}` | apps/web/src/features/writing/WriteToolbar.tsx:221 |
| `段落スタイル` | apps/web/src/features/writing/WriteToolbar.tsx:228 |
| `文字の書式` | apps/web/src/features/writing/WriteToolbar.tsx:230 |
| `太字` | apps/web/src/features/writing/WriteToolbar.tsx:233 |
| `斜体` | apps/web/src/features/writing/WriteToolbar.tsx:242 |
| `下線` | apps/web/src/features/writing/WriteToolbar.tsx:251 |
| `文字の色` | apps/web/src/features/writing/WriteToolbar.tsx:261,407 |
| `ハイライトの色` | apps/web/src/features/writing/WriteToolbar.tsx:264,412 |
| `リンクを挿入` | apps/web/src/features/writing/WriteToolbar.tsx:272 |
| `配置: ${alignNow.label}` | apps/web/src/features/writing/WriteToolbar.tsx:282 |
| `リスト` | apps/web/src/features/writing/WriteToolbar.tsx:288 |
| `チェックリスト` | apps/web/src/features/writing/WriteToolbar.tsx:291,428 |
| `箇条書き` | apps/web/src/features/writing/WriteToolbar.tsx:300,435 |
| `番号付きリスト` | apps/web/src/features/writing/WriteToolbar.tsx:309,442 |
| `インデント減` | apps/web/src/features/writing/WriteToolbar.tsx:322,453 |
| `インデント増` | apps/web/src/features/writing/WriteToolbar.tsx:330,460 |
| `その他` | apps/web/src/features/writing/WriteToolbar.tsx:339 |
| `取り消し線` | apps/web/src/features/writing/WriteToolbar.tsx:383 |
| `上付き文字` | apps/web/src/features/writing/WriteToolbar.tsx:390 |
| `下付き文字` | apps/web/src/features/writing/WriteToolbar.tsx:397 |
| `引用` | apps/web/src/features/writing/WriteToolbar.tsx:402 |
| `配置` | apps/web/src/features/writing/WriteToolbar.tsx:420 |
| `表を挿入` | apps/web/src/features/writing/WriteToolbar.tsx:468 |
| `表の編集` | apps/web/src/features/writing/WriteToolbar.tsx:471 |
| `区切り線を挿入` | apps/web/src/features/writing/WriteToolbar.tsx:474 |
| `書式をクリア` | apps/web/src/features/writing/WriteToolbar.tsx:475 |
| `検索と置換` | apps/web/src/features/writing/WriteToolbar.tsx:479 |
| `文字カウント` | apps/web/src/features/writing/WriteToolbar.tsx:485 |
| `キーボード ショートカット` | apps/web/src/features/writing/WriteToolbar.tsx:491 |
| `印刷` | apps/web/src/features/writing/WriteToolbar.tsx:496 |
| `HTML でダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:499 |
| `Markdown でダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:504 |
| `テキストでダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:509 |
| `行を上に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:517 |
| `行を下に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:518 |
| `列を左に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:519 |
| `列を右に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:520 |
| `行を削除` | apps/web/src/features/writing/WriteToolbar.tsx:521 |
| `列を削除` | apps/web/src/features/writing/WriteToolbar.tsx:522 |
| `表を削除` | apps/web/src/features/writing/WriteToolbar.tsx:523 |

## 共通 integrations

11 件（11 行）

| 文字列 | 場所 |
| --- | --- |
| `ファイルが途中で欠けました。もう一度アップロードしてください。` | apps/web/src/integrations/api.ts:71 |
| `ファイルをアップロードできませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:74 |
| `取り込みを開始できませんでした` | apps/web/src/integrations/api.ts:206 |
| `取り込みの状態を取得できませんでした` | apps/web/src/integrations/api.ts:213 |
| `取り込みを完了できませんでした` | apps/web/src/integrations/api.ts:220 |
| `取り込みは継続中です。時間をおいて再試行してください` | apps/web/src/integrations/api.ts:223 |
| `取り込みに失敗しました` | apps/web/src/integrations/api.ts:234 |
| `Figma 連携が未設定です。書き出した PNG/PDF を添付してください` | apps/web/src/integrations/api.ts:254 |
| `Figma から取り込めませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:255 |
| `ファイルが途中で欠けました。もう一度添付してください。` | apps/web/src/integrations/api.ts:341 |
| `ファイルを添付できませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:344 |

## 共通 lib

252 件（231 行）

| 文字列 | 場所 |
| --- | --- |
| `このファイルを閲覧する権限がありません` | apps/web/src/lib/artifactFiles.ts:29 |
| `ファイルを読み込めませんでした。もう一度お試しください。` | apps/web/src/lib/artifactFiles.ts:30 |
| `取得をキャンセルしました` | apps/web/src/lib/artifactFiles.ts:301 |
| `画像 ${…}-${…}-${…} ${…}${…}${…}.${ext}` | apps/web/src/lib/attachmentCompress.core.ts:187 |
| `髪型` | apps/web/src/lib/avatar.ts:114 |
| `トップス` | apps/web/src/lib/avatar.ts:115 |
| `小物` | apps/web/src/lib/avatar.ts:116 |
| `めがね` | apps/web/src/lib/avatar.ts:117 |
| `髪の色` | apps/web/src/lib/avatar.ts:124 |
| `肌の色` | apps/web/src/lib/avatar.ts:125 |
| `トップスの色` | apps/web/src/lib/avatar.ts:126 |
| `線の色` | apps/web/src/lib/avatar.ts:127 |
| `背景の色` | apps/web/src/lib/avatar.ts:128 |
| `ふわふわボブ` | apps/web/src/lib/avatar.ts:133 |
| `丸いボブ` | apps/web/src/lib/avatar.ts:134 |
| `ショート` | apps/web/src/lib/avatar.ts:135 |
| `カーリーショート` | apps/web/src/lib/avatar.ts:136 |
| `前髪ありのショート` | apps/web/src/lib/avatar.ts:137 |
| `流し前髪のショート` | apps/web/src/lib/avatar.ts:138 |
| `無造作ショート` | apps/web/src/lib/avatar.ts:139 |
| `ウェーブのミディアム` | apps/web/src/lib/avatar.ts:140 |
| `外ハネのロング` | apps/web/src/lib/avatar.ts:141 |
| `ロブ` | apps/web/src/lib/avatar.ts:142 |
| `ストレートのロング` | apps/web/src/lib/avatar.ts:143 |
| `流し前髪のロブ` | apps/web/src/lib/avatar.ts:144 |
| `ぱっつんボブ` | apps/web/src/lib/avatar.ts:145 |
| `お団子` | apps/web/src/lib/avatar.ts:146 |
| `低いサイドお団子` | apps/web/src/lib/avatar.ts:147 |
| `低いツインお団子` | apps/web/src/lib/avatar.ts:148 |
| `ポニーテール` | apps/web/src/lib/avatar.ts:149 |
| `低いポニーテール` | apps/web/src/lib/avatar.ts:150 |
| `低いツインテール` | apps/web/src/lib/avatar.ts:151 |
| `三つ編み` | apps/web/src/lib/avatar.ts:152 |
| `ぱっつんロング` | apps/web/src/lib/avatar.ts:153 |
| `流し前髪のロング` | apps/web/src/lib/avatar.ts:154 |
| `ウェーブのロング` | apps/web/src/lib/avatar.ts:155 |
| `カーリーロング` | apps/web/src/lib/avatar.ts:156 |
| `クロップドシャツ` | apps/web/src/lib/avatar.ts:158 |
| `タンクトップ` | apps/web/src/lib/avatar.ts:159 |
| `ドレープT` | apps/web/src/lib/avatar.ts:160 |
| `ポロシャツ` | apps/web/src/lib/avatar.ts:161 |
| `Tシャツ` | apps/web/src/lib/avatar.ts:162 |
| `シャツ` | apps/web/src/lib/avatar.ts:163 |
| `ジャケット` | apps/web/src/lib/avatar.ts:164 |
| `パーカー` | apps/web/src/lib/avatar.ts:165 |
| `なし` | apps/web/src/lib/avatar.ts:167 |
| `カニのカチューシャ` | apps/web/src/lib/avatar.ts:168 |
| `まぐろのお寿司` | apps/web/src/lib/avatar.ts:169 |
| `えびのお寿司` | apps/web/src/lib/avatar.ts:170 |
| `芽` | apps/web/src/lib/avatar.ts:171 |
| `ビール` | apps/web/src/lib/avatar.ts:172 |
| `触角` | apps/web/src/lib/avatar.ts:173 |
| `うさ耳` | apps/web/src/lib/avatar.ts:174 |
| `天使の輪` | apps/web/src/lib/avatar.ts:175 |
| `王冠` | apps/web/src/lib/avatar.ts:176 |
| `花` | apps/web/src/lib/avatar.ts:177 |
| `アイスクリーム` | apps/web/src/lib/avatar.ts:178 |
| `あひる` | apps/web/src/lib/avatar.ts:179 |
| `サンタ帽` | apps/web/src/lib/avatar.ts:180 |
| `カメラ` | apps/web/src/lib/avatar.ts:181 |
| `風鈴` | apps/web/src/lib/avatar.ts:182 |
| `かえる` | apps/web/src/lib/avatar.ts:183 |
| `ラムネ` | apps/web/src/lib/avatar.ts:184 |
| `たこ焼き` | apps/web/src/lib/avatar.ts:185 |
| `チョコバナナ` | apps/web/src/lib/avatar.ts:186 |
| `ヨーヨー` | apps/web/src/lib/avatar.ts:187 |
| `ビーチボール` | apps/web/src/lib/avatar.ts:188 |
| `ひまわり` | apps/web/src/lib/avatar.ts:189 |
| `なす` | apps/web/src/lib/avatar.ts:190 |
| `サメ` | apps/web/src/lib/avatar.ts:191 |
| `きつねのお面` | apps/web/src/lib/avatar.ts:192 |
| `バナナ` | apps/web/src/lib/avatar.ts:193 |
| `スイカ` | apps/web/src/lib/avatar.ts:194 |
| `パイナップル` | apps/web/src/lib/avatar.ts:195 |
| `りんご飴` | apps/web/src/lib/avatar.ts:196 |
| `サングラス` | apps/web/src/lib/avatar.ts:197 |
| `ゴーグル` | apps/web/src/lib/avatar.ts:198 |
| `トラ猫` | apps/web/src/lib/avatar.ts:199 |
| `クリーム色の猫` | apps/web/src/lib/avatar.ts:200 |
| `茶トラ猫` | apps/web/src/lib/avatar.ts:201 |
| `白猫` | apps/web/src/lib/avatar.ts:202 |
| `黒猫` | apps/web/src/lib/avatar.ts:203 |
| `ハチワレ猫` | apps/web/src/lib/avatar.ts:204 |
| `シャム猫` | apps/web/src/lib/avatar.ts:205 |
| `灰色の猫` | apps/web/src/lib/avatar.ts:206 |
| `トラ柄のハチワレ猫` | apps/web/src/lib/avatar.ts:207 |
| `三毛猫` | apps/web/src/lib/avatar.ts:208 |
| `キジトラ猫` | apps/web/src/lib/avatar.ts:209 |
| `丸めがね` | apps/web/src/lib/avatar.ts:211 |
| `小さいめがね` | apps/web/src/lib/avatar.ts:212 |
| `白` | apps/web/src/lib/avatar.ts:227,261,270,291 |
| `明るい灰色` | apps/web/src/lib/avatar.ts:228 |
| `灰色` | apps/web/src/lib/avatar.ts:229 |
| `濃い灰色` | apps/web/src/lib/avatar.ts:230,284 |
| `黒` | apps/web/src/lib/avatar.ts:231,250,283 |
| `赤` | apps/web/src/lib/avatar.ts:234,262 |
| `オレンジ` | apps/web/src/lib/avatar.ts:235 |
| `黄` | apps/web/src/lib/avatar.ts:236 |
| `緑` | apps/web/src/lib/avatar.ts:237,266 |
| `青緑` | apps/web/src/lib/avatar.ts:238,267 |
| `青` | apps/web/src/lib/avatar.ts:239,264 |
| `ネイビー` | apps/web/src/lib/avatar.ts:240,286 |
| `紫` | apps/web/src/lib/avatar.ts:241,265 |
| `ピンク` | apps/web/src/lib/avatar.ts:242,263 |
| `茶` | apps/web/src/lib/avatar.ts:243,253 |
| `ベージュ` | apps/web/src/lib/avatar.ts:244 |
| `黒に近い茶` | apps/web/src/lib/avatar.ts:251 |
| `ダークブラウン` | apps/web/src/lib/avatar.ts:252,285 |
| `明るい茶` | apps/web/src/lib/avatar.ts:254 |
| `赤茶` | apps/web/src/lib/avatar.ts:255 |
| `キャラメル` | apps/web/src/lib/avatar.ts:256 |
| `ハニーブラウン` | apps/web/src/lib/avatar.ts:257 |
| `金` | apps/web/src/lib/avatar.ts:258 |
| `プラチナ` | apps/web/src/lib/avatar.ts:259 |
| `銀` | apps/web/src/lib/avatar.ts:260 |
| `とても明るい` | apps/web/src/lib/avatar.ts:271 |
| `明るい` | apps/web/src/lib/avatar.ts:272 |
| `やや明るい` | apps/web/src/lib/avatar.ts:273 |
| `中間` | apps/web/src/lib/avatar.ts:274 |
| `やや濃い` | apps/web/src/lib/avatar.ts:275 |
| `濃い` | apps/web/src/lib/avatar.ts:276 |
| `とても濃い` | apps/web/src/lib/avatar.ts:277 |
| `深い` | apps/web/src/lib/avatar.ts:278 |
| `最も深い` | apps/web/src/lib/avatar.ts:279 |
| `ワイン` | apps/web/src/lib/avatar.ts:287 |
| `生成り（既定）` | apps/web/src/lib/avatar.ts:290 |
| `クリーム` | apps/web/src/lib/avatar.ts:292 |
| `桜` | apps/web/src/lib/avatar.ts:293 |
| `若葉` | apps/web/src/lib/avatar.ts:294 |
| `空` | apps/web/src/lib/avatar.ts:295 |
| `藤` | apps/web/src/lib/avatar.ts:296 |
| `レモン` | apps/web/src/lib/avatar.ts:297 |
| `水` | apps/web/src/lib/avatar.ts:298 |
| `桃` | apps/web/src/lib/avatar.ts:299 |
| `灰青` | apps/web/src/lib/avatar.ts:300 |
| `墨` | apps/web/src/lib/avatar.ts:301 |
| `期限超過` | apps/web/src/lib/format.ts:78 |
| `残り ${…} 日` | apps/web/src/lib/format.ts:80 |
| `残り ${h} 時間` | apps/web/src/lib/format.ts:81 |
| `残り ${…} 分` | apps/web/src/lib/format.ts:82 |
| `下書き` | apps/web/src/lib/labels.ts:3 |
| `進行中` | apps/web/src/lib/labels.ts:4 |
| `保留` | apps/web/src/lib/labels.ts:5 |
| `校了` | apps/web/src/lib/labels.ts:6,70,104 |
| `中止` | apps/web/src/lib/labels.ts:7 |
| `準備中` | apps/web/src/lib/labels.ts:10 |
| `受付中` | apps/web/src/lib/labels.ts:11 |
| `受付終了` | apps/web/src/lib/labels.ts:12 |
| `無効` | apps/web/src/lib/labels.ts:13 |
| `期限後` | apps/web/src/lib/labels.ts:16 |
| `新版提出` | apps/web/src/lib/labels.ts:17 |
| `無効化` | apps/web/src/lib/labels.ts:18 |
| `修正提案` | apps/web/src/lib/labels.ts:21 |
| `質問` | apps/web/src/lib/labels.ts:22 |
| `議論` | apps/web/src/lib/labels.ts:23 |
| `合意事項` | apps/web/src/lib/labels.ts:24 |
| `指摘` | apps/web/src/lib/labels.ts:28 |
| `相談` | apps/web/src/lib/labels.ts:29 |
| `メッセージ` | apps/web/src/lib/labels.ts:30 |
| `重大` | apps/web/src/lib/labels.ts:33 |
| `重要` | apps/web/src/lib/labels.ts:34 |
| `軽微` | apps/web/src/lib/labels.ts:35 |
| `情報` | apps/web/src/lib/labels.ts:36 |
| `未対応` | apps/web/src/lib/labels.ts:39 |
| `確認済み` | apps/web/src/lib/labels.ts:40,85 |
| `採用` | apps/web/src/lib/labels.ts:41 |
| `不採用` | apps/web/src/lib/labels.ts:42 |
| `次版へ持ち越し` | apps/web/src/lib/labels.ts:43 |
| `反映済み` | apps/web/src/lib/labels.ts:44 |
| `未確認` | apps/web/src/lib/labels.ts:47 |
| `閲覧済み` | apps/web/src/lib/labels.ts:48 |
| `校正完了` | apps/web/src/lib/labels.ts:49 |
| `免除` | apps/web/src/lib/labels.ts:50,86 |
| `閲覧` | apps/web/src/lib/labels.ts:53 |
| `校正` | apps/web/src/lib/labels.ts:54 |
| `編集（制作委任）` | apps/web/src/lib/labels.ts:55 |
| `管理` | apps/web/src/lib/labels.ts:56 |
| `画像` | apps/web/src/lib/labels.ts:60 |
| `文章` | apps/web/src/lib/labels.ts:61 |
| `SNS 投稿` | apps/web/src/lib/labels.ts:62 |
| `動画` | apps/web/src/lib/labels.ts:63 |
| `その他` | apps/web/src/lib/labels.ts:66 |
| `校了を宣言` | apps/web/src/lib/labels.ts:69 |
| `例外校了` | apps/web/src/lib/labels.ts:71 |
| `再開` | apps/web/src/lib/labels.ts:72,105 |
| `この制作物は校了済みのため、新しいコメントはできません` | apps/web/src/lib/labels.ts:75 |
| `新版が提出されたため、この版の受付は終了しました` | apps/web/src/lib/labels.ts:76 |
| `校正期限を過ぎたため、この版の受付は終了しました` | apps/web/src/lib/labels.ts:77 |
| `この版の受付は終了しています` | apps/web/src/lib/labels.ts:78 |
| `この版は無効化されています` | apps/web/src/lib/labels.ts:79 |
| `最新の受付対象版ではありません` | apps/web/src/lib/labels.ts:80 |
| `この制作物にコメントする権限がありません` | apps/web/src/lib/labels.ts:81 |
| `未完了` | apps/web/src/lib/labels.ts:84 |
| `変更点` | apps/web/src/lib/labels.ts:90 |
| `セルフチェック` | apps/web/src/lib/labels.ts:91 |
| `元データ（.ai・.indd）` | apps/web/src/lib/labels.ts:92 |
| `代理提出の理由` | apps/web/src/lib/labels.ts:93 |
| `版の提出` | apps/web/src/lib/labels.ts:96 |
| `校正の割り当て` | apps/web/src/lib/labels.ts:97 |
| `コメント` | apps/web/src/lib/labels.ts:98 |
| `採否` | apps/web/src/lib/labels.ts:99 |
| `対応担当` | apps/web/src/lib/labels.ts:100 |
| `専門確認の依頼` | apps/web/src/lib/labels.ts:101 |
| `専門確認の完了` | apps/web/src/lib/labels.ts:102 |
| `期限接近` | apps/web/src/lib/labels.ts:103 |
| `版の無効化` | apps/web/src/lib/labels.ts:106 |
| `自動校正` | apps/web/src/lib/labels.ts:107 |
| `表記ルールの提案` | apps/web/src/lib/labels.ts:108 |
| `提案の結果` | apps/web/src/lib/labels.ts:109 |
| `進行中に戻す` | apps/web/src/lib/labels.ts:112 |
| `保留にする` | apps/web/src/lib/labels.ts:113 |
| `中止する` | apps/web/src/lib/labels.ts:114 |
| `ファイルをアップロードできませんでした。再送すると送信済みの部分から再開します。` | apps/web/src/lib/multipartUpload.ts:55 |
| `その他` | apps/web/src/lib/push.ts:74 |
| `ブラウザ` | apps/web/src/lib/push.ts:83 |
| `Service Worker がまだ準備できていません。少し待ってからやり直してください` | apps/web/src/lib/push.ts:94 |
| `この端末の通知を設定できませんでした` | apps/web/src/lib/push.ts:105 |
| `新しいバージョンがあります` | apps/web/src/lib/pwa.ts:15 |
| `更新` | apps/web/src/lib/pwa.ts:15 |
| `閉じる` | apps/web/src/lib/pwa.ts:17,81 |
| `オフラインです。つながるまで最新の内容は表示されず、保存も完了しません` | apps/web/src/lib/pwa.ts:77 |
| `オンラインに戻りました` | apps/web/src/lib/pwa.ts:86 |
| `たった今` | apps/web/src/lib/relativeTime.ts:24 |
| `${r.value} 分前` | apps/web/src/lib/relativeTime.ts:26 |
| `${r.value} 時間前` | apps/web/src/lib/relativeTime.ts:28 |
| `未提出` | apps/web/src/lib/stageInfo.ts:6 |
| `校正中` | apps/web/src/lib/stageInfo.ts:7 |
| `受付終了` | apps/web/src/lib/stageInfo.ts:8 |
| `保留` | apps/web/src/lib/stageInfo.ts:9 |
| `校了` | apps/web/src/lib/stageInfo.ts:10 |
| `閉じる` | apps/web/src/lib/toast.ts:58 |

## 共通 ui

54 件（47 行）

| 文字列 | 場所 |
| --- | --- |
| `操作` | apps/web/src/ui/ActionSheet.tsx:91,112 |
| `校正システム` | apps/web/src/ui/AppBarSlot.tsx:6 |
| `${label}で並べ替え` | apps/web/src/ui/DataTable.tsx:83 |
| `件数` | apps/web/src/ui/DataTable.tsx:136 |
| `前のページ` | apps/web/src/ui/DataTable.tsx:137 |
| `次のページ` | apps/web/src/ui/DataTable.tsx:138 |
| `最初のページ` | apps/web/src/ui/DataTable.tsx:139 |
| `最後のページ` | apps/web/src/ui/DataTable.tsx:140 |
| `年` | apps/web/src/ui/DateField.tsx:118 |
| `月` | apps/web/src/ui/DateField.tsx:119 |
| `日` | apps/web/src/ui/DateField.tsx:120 |
| `カレンダーから選ぶ` | apps/web/src/ui/DateField.tsx:123 |
| `時刻を指定` | apps/web/src/ui/DateField.tsx:138 |
| `時刻` | apps/web/src/ui/DateField.tsx:144 |
| `時` | apps/web/src/ui/DateField.tsx:153,196 |
| `分` | apps/web/src/ui/DateField.tsx:154,197 |
| `時刻を選ぶ` | apps/web/src/ui/DateField.tsx:159,198 |
| `日付だけでも、時刻を付けてもよい` | apps/web/src/ui/DateField.tsx:168,173 |
| `決定` | apps/web/src/ui/DateField.tsx:182,194 |
| `キャンセル` | apps/web/src/ui/DateField.tsx:183,195 |
| `前の月` | apps/web/src/ui/DateField.tsx:184 |
| `次の月` | apps/web/src/ui/DateField.tsx:185 |
| `前の年` | apps/web/src/ui/DateField.tsx:186 |
| `次の年` | apps/web/src/ui/DateField.tsx:187 |
| `時刻を入力` | apps/web/src/ui/DateField.tsx:199 |
| `入力方法を切り替える` | apps/web/src/ui/DateField.tsx:200 |
| `いいね` | apps/web/src/ui/Reactions.tsx:23 |
| `ありがとう` | apps/web/src/ui/Reactions.tsx:24 |
| `見ました` | apps/web/src/ui/Reactions.tsx:25 |
| `おめでとう` | apps/web/src/ui/Reactions.tsx:26 |
| `ひらめき` | apps/web/src/ui/Reactions.tsx:27 |
| `好き` | apps/web/src/ui/Reactions.tsx:28 |
| `リアクション` | apps/web/src/ui/Reactions.tsx:67 |
| `${r.emoji} ${…} ${r.count} 人${…}` | apps/web/src/ui/Reactions.tsx:77 |
| `（自分も）` | apps/web/src/ui/Reactions.tsx:77 |
| `（付けています）` | apps/web/src/ui/Reactions.tsx:120 |
| `${label}の選択済み` | apps/web/src/ui/UserPicker.tsx:108 |
| `${…} を外す` | apps/web/src/ui/UserPicker.tsx:118 |
| `名前・メール・グループで検索` | apps/web/src/ui/UserPicker.tsx:135 |
| `名前・メールで検索` | apps/web/src/ui/UserPicker.tsx:135 |
| `検索しています…` | apps/web/src/ui/UserPicker.tsx:162 |
| `該当するユーザーがいません` | apps/web/src/ui/UserPicker.tsx:163 |
| `候補を表示するには文字を入力` | apps/web/src/ui/UserPicker.tsx:163 |
| `グループ・${…}` | apps/web/src/ui/UserPicker.tsx:175 |
| `あと ${g.adds.length} 人` | apps/web/src/ui/UserPicker.tsx:177 |
| `${g.memberIds.length} 人` | apps/web/src/ui/UserPicker.tsx:178 |
| `${u.generation} 代` | apps/web/src/ui/UserPicker.tsx:185 |

## 通知

61 件（58 行）

| 文字列 | 場所 |
| --- | --- |
| `制作物が例外校了しました` | packages/application/src/usecases/approvals.ts:171 |
| `制作物が校了しました` | packages/application/src/usecases/approvals.ts:171 |
| `「${work.title}」${…}を${who}が${…}しました${…}${…}` | packages/application/src/usecases/approvals.ts:172 |
| `例外校了` | packages/application/src/usecases/approvals.ts:172 |
| `校了` | packages/application/src/usecases/approvals.ts:172 |
| `（理由: ${…}）` | packages/application/src/usecases/approvals.ts:173 |
| `校了が解除されました` | packages/application/src/usecases/approvals.ts:221 |
| `「${work.title}」を${who}が再開しました（理由: ${…}）` | packages/application/src/usecases/approvals.ts:222 |
| `自動校正が終わりました` | packages/application/src/usecases/autoProofread.ts:272 |
| `${…}: 表記のコメント ${total} 件。校正画面の「自動校正」で確認してください（自動では解決済みになりません）。` | packages/application/src/usecases/autoProofread.ts:273 |
| `専門確認を依頼されました` | packages/application/src/usecases/checks.ts:54 |
| `${who}から` | packages/application/src/usecases/checks.ts:55 |
| `専門確認が完了しました` | packages/application/src/usecases/checks.ts:110 |
| `${…}が「${check.label}」を完了しました` | packages/application/src/usecases/checks.ts:111 |
| `新しいコメント` | packages/application/src/usecases/comments.ts:210 |
| `コメントに返信がありました` | packages/application/src/usecases/comments.ts:322 |
| `メンションされました` | packages/application/src/usecases/comments.ts:496 |
| `コメントの採否が決まりました` | packages/application/src/usecases/comments.ts:546 |
| `${…}が「${label}」にしました${…}: ${…}` | packages/application/src/usecases/comments.ts:547 |
| `（理由: ${…}）` | packages/application/src/usecases/comments.ts:548 |
| `「${label}」にしました` | packages/application/src/usecases/comments.ts:550 |
| `コメントの対応担当になりました` | packages/application/src/usecases/comments.ts:589 |
| `${who}から` | packages/application/src/usecases/comments.ts:590 |
| `コメントが次版へ持ち越されました` | packages/application/src/usecases/comments.ts:891 |
| `表記ルールの提案が届きました` | packages/application/src/usecases/notation.ts:645 |
| `${…}カテゴリ ${input.categoryCode}「${…}」: ${…}` | packages/application/src/usecases/notation.ts:647 |
| `${who}から・` | packages/application/src/usecases/notation.ts:647 |
| `理由の記載なし` | packages/application/src/usecases/notation.ts:648 |
| `表記ルールの提案が承認されました` | packages/application/src/usecases/notation.ts:797 |
| `表記ルールの提案が却下されました` | packages/application/src/usecases/notation.ts:798 |
| `日` | packages/application/src/usecases/notifications.ts:46 |
| `月` | packages/application/src/usecases/notifications.ts:46 |
| `火` | packages/application/src/usecases/notifications.ts:46 |
| `水` | packages/application/src/usecases/notifications.ts:46 |
| `木` | packages/application/src/usecases/notifications.ts:46 |
| `金` | packages/application/src/usecases/notifications.ts:46 |
| `土` | packages/application/src/usecases/notifications.ts:46 |
| `${name}さん` | packages/application/src/usecases/notifications.ts:56 |
| `閲覧できない制作物の通知です` | packages/application/src/usecases/notifications.ts:69 |
| `この制作物を見る権限がありません。必要ならシステム管理者に閲覧権限を依頼してください。` | packages/application/src/usecases/notifications.ts:70 |
| `削除されたコメントの通知です` | packages/application/src/usecases/notifications.ts:93 |
| `校正を割り当てられました` | packages/application/src/usecases/reviews.ts:71 |
| `${…}。締切は ${…}。${…}` | packages/application/src/usecases/reviews.ts:72 |
| `${who}から` | packages/application/src/usecases/reviews.ts:72 |
| `見てほしい観点: ${…}` | packages/application/src/usecases/reviews.ts:74 |
| `校正画面で内容を確認し、終わったら「校正を完了」を押してください。` | packages/application/src/usecases/reviews.ts:75 |
| `校正の締切が近づいています` | packages/application/src/usecases/reviews.ts:137 |
| `${…}・締切は ${…}。それまでに校正画面で確認し、「校正を完了」を押してください。締切を過ぎるとコメントできません。` | packages/application/src/usecases/reviews.ts:138 |
| `新しい版が提出されました` | packages/application/src/usecases/submissions.ts:497 |
| `変更点の記載なし` | packages/application/src/usecases/submissions.ts:499 |
| `専門確認を依頼されました` | packages/application/src/usecases/submissions.ts:510 |
| `${who}から` | packages/application/src/usecases/submissions.ts:511 |
| `版が無効になりました` | packages/application/src/usecases/submissions.ts:556 |
| `${…}が無効にしました（理由: ${…}）` | packages/application/src/usecases/submissions.ts:557 |
| `新しい通知` | packages/domain/src/notification/push.ts:188,208 |
| `校正システムを開いて確認してください` | packages/domain/src/notification/push.ts:189 |
| `非公開の制作物` | packages/domain/src/notification/push.ts:198,212 |
| `校正システム` | packages/domain/src/notification/push.ts:209,225 |

## エラー

226 件（225 行）

| 文字列 | 場所 |
| --- | --- |
| `最後のシステム管理者は外せません` | apps/convex/convex/admin.ts:16 |
| `代は 1〜999 の整数で入力してください` | apps/convex/convex/admin.ts:46 |
| `ユーザーが見つかりません` | apps/convex/convex/admin.ts:48 |
| `AI に送れるのは ${config.policy.maxChars} 文字までです（${text.length} 文字）` | apps/convex/convex/ai.ts:188 |
| `AI の利用上限に達しました。時間をおいて再試行してください` | apps/convex/convex/ai.ts:197 |
| `AI の処理を完了できませんでした` | apps/convex/convex/aiWorkflow.ts:106 |
| `処理を完了できませんでした` | apps/convex/convex/processing.ts:234 |
| `処理の期限が切れました` | apps/convex/convex/processing.ts:349 |
| `サインインしてください` | apps/web/src/lib/errors.ts:6 |
| `この操作をする権限がありません。対象が無いか、閲覧の権限がありません。` | apps/web/src/lib/errors.ts:7 |
| `閲覧権限を変更できるのはシステム管理者だけです` | apps/web/src/lib/errors.ts:8 |
| `グループには権限を付けられません。個人を選んでください。` | apps/web/src/lib/errors.ts:9 |
| `この制作物は進行中ではありません` | apps/web/src/lib/errors.ts:10 |
| `この制作物は校了済みです。変更するには校了者が理由を書いて再開してください。` | apps/web/src/lib/errors.ts:12 |
| `この制作物は校了されていません` | apps/web/src/lib/errors.ts:13 |
| `通常版を提出した後は 0版（ラフ）を提出できません` | apps/web/src/lib/errors.ts:14 |
| `この版は校正を受け付けていません` | apps/web/src/lib/errors.ts:15 |
| `校正の締切を過ぎています` | apps/web/src/lib/errors.ts:16 |
| `最新の受付中の版ではありません` | apps/web/src/lib/errors.ts:17 |
| `校正の締切は今より後にしてください` | apps/web/src/lib/errors.ts:18 |
| `確認できていないファイルがあります。確認できなかったファイルをアップロードし直してから提出してください。` | apps/web/src/lib/errors.ts:20 |
| `ファイルか外部リンクを 1 件以上追加してください` | apps/web/src/lib/errors.ts:21 |
| `提出の必須項目が不足しています` | apps/web/src/lib/errors.ts:22 |
| `校正できるファイルがありません。Illustrator（.ai）と InDesign（.indd）は紙面に出せないことがあるので、書き出した PDF か画像も一緒に出してください。` | apps/web/src/lib/errors.ts:24 |
| `ファイルが大きすぎます。1 ファイルは 100 MB までです。書き出しの画質を下げるか、ファイルを分けて出してください。` | apps/web/src/lib/errors.ts:26 |
| `この提出の準備はもう確定したか、キャンセルされています` | apps/web/src/lib/errors.ts:27 |
| `この提出の準備は期限が切れました。もう一度提出し直してください。` | apps/web/src/lib/errors.ts:28 |
| `アップロードするファイルが見つかりません` | apps/web/src/lib/errors.ts:29 |
| `このファイルは今はアップロードできません` | apps/web/src/lib/errors.ts:30 |
| `アップロードを確認できませんでした。もう一度アップロードしてください。` | apps/web/src/lib/errors.ts:32 |
| `アップロードに時間がかかりすぎました。もう一度アップロードしてください。` | apps/web/src/lib/errors.ts:33 |
| `ファイルを受け付けられません。時間をおいてもう一度お試しください。` | apps/web/src/lib/errors.ts:34 |
| `準備している間に別の版が提出されました。最新の版を確認してから、もう一度提出し直してください。` | apps/web/src/lib/errors.ts:36 |
| `不採用・持ち越しには理由を書いてください` | apps/web/src/lib/errors.ts:37 |
| `このコメントの状態からは変更できません` | apps/web/src/lib/errors.ts:38 |
| `受付が終わった版には返信できません。制作者は採否だけ記録できます。` | apps/web/src/lib/errors.ts:39 |
| `SNS アカウントの内容を確認してください。ユーザー名は各サービスの規則に合わせ、アイコンは画像を選びます。` | apps/web/src/lib/errors.ts:41 |
| `SNS アカウントはこれ以上登録できません` | apps/web/src/lib/errors.ts:42 |
| `取り込めない行があります。確認の表で理由を見て、CSV を直してください。` | apps/web/src/lib/errors.ts:43 |
| `制作物の内容を確認してください。名称・区分・制作者・校了者は必須です。` | apps/web/src/lib/errors.ts:44 |
| `この SNS アカウントは制作物に割り当てられているため削除できません。先に割り当てを外してください。` | apps/web/src/lib/errors.ts:46 |
| `局・担当の内容を確認してください。名前は 40 文字まで、担当は局の下に作成します。使われている局・担当は種類を変更できません。` | apps/web/src/lib/errors.ts:48 |
| `同じ局の中に同じ名前があります。別の名前にしてください` | apps/web/src/lib/errors.ts:49 |
| `制作物が使っている、または担当がある局は削除できません` | apps/web/src/lib/errors.ts:50 |
| `選んだ局・担当が見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:51 |
| `グループの内容を確認してください。名前は 30 文字まで（「@」は使えません）、所属する人は 100 人までです。` | apps/web/src/lib/errors.ts:53 |
| `同じ名前のグループがあります。別の名前にしてください` | apps/web/src/lib/errors.ts:54 |
| `選んだグループが見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:55 |
| `一度にメンションできるのは 10 人までです` | apps/web/src/lib/errors.ts:56 |
| `本文が長すぎます。5000 文字までです` | apps/web/src/lib/errors.ts:57 |
| `本文の書式を読み取れませんでした。画面を更新してもう一度お試しください` | apps/web/src/lib/errors.ts:59 |
| `この制作物を見られない人はメンションできません` | apps/web/src/lib/errors.ts:60 |
| `コメントの位置を選び直してください。文章は 1 文字以上、引用は 200 文字までです。` | apps/web/src/lib/errors.ts:62 |
| `コメントの位置がこの版のファイルにありません` | apps/web/src/lib/errors.ts:63 |
| `校了できるのは、この制作物の校了者だけです` | apps/web/src/lib/errors.ts:64 |
| `この版の校了はすでに宣言しています。ほかの校了者が宣言すると校了になります` | apps/web/src/lib/errors.ts:66 |
| `校了できるのは最新の通常版だけです` | apps/web/src/lib/errors.ts:67 |
| `0版（ラフ）からは校了できません` | apps/web/src/lib/errors.ts:68 |
| `未対応のコメントが残っています。採否を決めるか、理由を書いて例外校了してください。` | apps/web/src/lib/errors.ts:70 |
| `制作者本人が校了するには、制作者・校了者以外の人（主管・校正者など）が、この版の独立確認をしておく必要があります` | apps/web/src/lib/errors.ts:72 |
| `制作者・校了者は独立確認をできません` | apps/web/src/lib/errors.ts:73 |
| `この制作物は独立確認なしで校了できます（独立確認は、制作者本人が校了するときだけ必要です）` | apps/web/src/lib/errors.ts:75 |
| `再開の理由を書いてください` | apps/web/src/lib/errors.ts:76 |
| `この制作物の状態からは変更できません` | apps/web/src/lib/errors.ts:77 |
| `コメントを訂正できるのは投稿した本人だけです` | apps/web/src/lib/errors.ts:78 |
| `コメントや返信を削除できるのは投稿した本人だけです` | apps/web/src/lib/errors.ts:79 |
| `このコメントは削除されています` | apps/web/src/lib/errors.ts:80 |
| `この返信は見つかりません。すでに削除されています。` | apps/web/src/lib/errors.ts:81 |
| `持ち越し先の版は校正を受け付けていません` | apps/web/src/lib/errors.ts:82 |
| `このコメントはもう次版へ持ち越されています` | apps/web/src/lib/errors.ts:83 |
| `同じ版へは持ち越せません` | apps/web/src/lib/errors.ts:84 |
| `このコメントは持ち越しの対象外です` | apps/web/src/lib/errors.ts:85 |
| `メッセージは採否の対象外です` | apps/web/src/lib/errors.ts:86 |
| `採否の決定後のコメント・自動校正のコメントは性質を変更できません` | apps/web/src/lib/errors.ts:87 |
| `無効化できるのは受付中の版だけです` | apps/web/src/lib/errors.ts:88 |
| `無効化の理由を書いてください` | apps/web/src/lib/errors.ts:89 |
| `専門確認が見つかりません` | apps/web/src/lib/errors.ts:90 |
| `この専門確認はもう完了しているか、免除されています` | apps/web/src/lib/errors.ts:91 |
| `この専門確認を完了できるのは担当者（または主管・校了者）だけです` | apps/web/src/lib/errors.ts:92 |
| `免除の理由を書いてください` | apps/web/src/lib/errors.ts:93 |
| `未完了の専門確認があります。確認を完了するか免除するか、理由を書いて例外校了してください。` | apps/web/src/lib/errors.ts:95 |
| `ほかの人が先に変更しました。画面を更新してから、もう一度お試しください。` | apps/web/src/lib/errors.ts:96 |
| `文章を保存できません。大きすぎるか、形式が壊れています。` | apps/web/src/lib/errors.ts:97 |
| `下書きが大きすぎて保存できません。文章と書式を合わせて約 900 KB までです。文章を分けるか、長い部分を減らしてください。` | apps/web/src/lib/errors.ts:99 |
| `投稿の内容と添付する画像が対応していません。画像をそろえ直してから提出してください。` | apps/web/src/lib/errors.ts:101 |
| `この制作物の下書きとは形式が違うため保存できません。制作物に合ったエディタで開いてください。` | apps/web/src/lib/errors.ts:103 |
| `ルールの内容を確認してください` | apps/web/src/lib/errors.ts:104 |
| `このカテゴリのルールを編集・承認する権限がありません` | apps/web/src/lib/errors.ts:105 |
| `カテゴリの設定を確認してください。存在しない継承元や、継承の循環があります。` | apps/web/src/lib/errors.ts:107 |
| `この提案はもう処理されています` | apps/web/src/lib/errors.ts:108 |
| `同じ操作はもう処理されています` | apps/web/src/lib/errors.ts:109 |
| `この端末への通知を設定できませんでした。ブラウザを更新してやり直してください。` | apps/web/src/lib/errors.ts:111 |
| `通知の設定を保存できませんでした。もう一度お試しください。` | apps/web/src/lib/errors.ts:112 |
| `添付を確認してください。1 つのコメントに付けられるのは 10 件までです。` | apps/web/src/lib/errors.ts:113 |
| `この添付は見つかりません。` | apps/web/src/lib/errors.ts:114 |
| `まだ添付できないファイルがあります。アップロードが終わってから投稿してください。` | apps/web/src/lib/errors.ts:116 |
| `アバターの設定を保存できませんでした。選び直してからもう一度お試しください。` | apps/web/src/lib/errors.ts:117 |
| `操作を完了できませんでした。もう一度お試しください${…}。` | apps/web/src/lib/errors.ts:127 |
| `（コード: ${code}）` | apps/web/src/lib/errors.ts:127 |
| `校了者を決める権限がありません` | apps/web/src/lib/errors.ts:148 |
| `制作物を登録する権限がありません` | apps/web/src/lib/errors.ts:149 |
| `${…} 件目を登録できません: ${why}` | apps/web/src/lib/errors.ts:163 |
| `この制作物には別の形式の下書きがあります。そのまま保存すると原稿が消えるため保存しませんでした。置き換える場合は、エディタの案内から明示的に置き換えてください。` | apps/web/src/lib/errors.ts:166 |
| `提出できません: ${first}。画像をそろえ直してから提出してください。` | apps/web/src/lib/errors.ts:169 |
| `一度にメンションできるグループは ${…} つまでです` | apps/web/src/lib/errors.ts:172 |
| `メンションしたグループが見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:174 |
| `グループはこれ以上作成できません${…}` | apps/web/src/lib/errors.ts:176 |
| `（${d.max} まで）` | apps/web/src/lib/errors.ts:176,178 |
| `局・担当はこれ以上登録できません${…}` | apps/web/src/lib/errors.ts:178 |
| `このコメントは今「${from}」なので、訂正できません` | apps/web/src/lib/errors.ts:181 |
| `このコメントは今「${from}」なので、「${to}」にはできません` | apps/web/src/lib/errors.ts:184 |
| `このコメントは今「${from}」なので、変更できません` | apps/web/src/lib/errors.ts:185 |
| `この制作物は今「${from}」なので、「${to}」にはできません` | apps/web/src/lib/errors.ts:191 |
| `この制作物は今「${from}」なので、変更できません` | apps/web/src/lib/errors.ts:192 |
| `ルールの内容を確認してください: ${…}` | apps/web/src/lib/errors.ts:196 |
| `名称` | apps/web/src/lib/errors.ts:206 |
| `区分` | apps/web/src/lib/errors.ts:207 |
| `制作者` | apps/web/src/lib/errors.ts:208 |
| `校了者` | apps/web/src/lib/errors.ts:209 |
| `校了とみなす人数` | apps/web/src/lib/errors.ts:210 |
| `主管・制作統括` | apps/web/src/lib/errors.ts:211 |
| `媒体` | apps/web/src/lib/errors.ts:212 |
| `機密区分` | apps/web/src/lib/errors.ts:213 |
| `制作担当` | apps/web/src/lib/errors.ts:214 |
| `${name}は ${…} つまでです。選び直してください（あとから変更できます）` | apps/web/src/lib/errors.ts:219 |
| `制作者を 1 人以上選んでください` | apps/web/src/lib/errors.ts:222 |
| `校了者を 1 人以上選んでください` | apps/web/src/lib/errors.ts:224 |
| `${name}を入力してください` | apps/web/src/lib/errors.ts:225 |
| `${name}は ${…} 文字までです` | apps/web/src/lib/errors.ts:226 |
| `決められた` | apps/web/src/lib/errors.ts:226 |
| `制作者は校了者にできません。校了者は制作者以外の人から選んでください` | apps/web/src/lib/errors.ts:228 |
| `${name}に空の値があります。選び直してください` | apps/web/src/lib/errors.ts:229 |
| `${name}に名簿にいない人が含まれています。一度サインインした人から選び直してください` | apps/web/src/lib/errors.ts:231 |
| `${name}の値が正しくありません` | apps/web/src/lib/errors.ts:232 |
| `${name}は 1 以上、校了者の人数（${…}）以下にしてください` | apps/web/src/lib/errors.ts:234 |
| `選んだ人数` | apps/web/src/lib/errors.ts:234 |
| `受付が終わったため検査しませんでした` | packages/application/src/usecases/autoProofread.ts:180 |
| `表記統一のカテゴリが選ばれていません` | packages/application/src/usecases/autoProofread.ts:184 |
| `長いため一部だけを検査しました` | packages/application/src/usecases/autoProofread.ts:264 |
| `カテゴリ ${draft.categoryCode} がありません` | packages/application/src/usecases/notation.ts:109 |
| `適用範囲のカテゴリ ${s} がありません` | packages/application/src/usecases/notation.ts:111 |
| `例外のカテゴリ ${e.value} がありません` | packages/application/src/usecases/notation.ts:114 |
| `ルールがありません` | packages/application/src/usecases/notation.ts:254 |
| `一度に取り込めるのは ${IMPORT_MAX} 件までです` | packages/application/src/usecases/notation.ts:386 |
| `統一表記が空です` | packages/application/src/usecases/notation.ts:570 |
| `報告する表記が空です` | packages/application/src/usecases/notation.ts:572 |
| `変更するルールがありません` | packages/application/src/usecases/notation.ts:576 |
| `サイズ不一致: 申告 ${file.declaredSize} / 実体 ${meta.size}` | packages/domain/src/comment/attachments.ts:218 |
| `ファイルが大きすぎます: ${meta.size}` | packages/domain/src/comment/attachments.ts:225 |
| `見出し行（統一表記・誤表記 などの列名）が見つかりません` | packages/domain/src/notation/importer.ts:126 |
| `統一表記が空なので取り込みません（説明として残します）` | packages/domain/src/notation/importer.ts:162 |
| `正規表現を使えません（${c.reason}）: ${p}` | packages/domain/src/notation/importer.ts:172 |
| `rules 配列が見つかりません` | packages/domain/src/notation/importer.ts:256 |
| `統一表記が空なので取り込みません` | packages/domain/src/notation/importer.ts:269 |
| `ruleId が不正です` | packages/domain/src/notation/importer.ts:321 |
| `カテゴリが空です` | packages/domain/src/notation/importer.ts:322 |
| `統一表記が空です` | packages/domain/src/notation/importer.ts:323 |
| `誤表記か正規表現のどちらかが必要です` | packages/domain/src/notation/importer.ts:325 |
| `題名・説明が長すぎます` | packages/domain/src/notation/importer.ts:326 |
| `表記が多すぎます` | packages/domain/src/notation/importer.ts:327 |
| `正規表現: ${c.reason}` | packages/domain/src/notation/importer.ts:330 |
| `例外の正規表現が不正です: ${e.value}` | packages/domain/src/notation/importer.ts:338 |
| `言語が不正です` | packages/domain/src/notation/importer.ts:339 |
| `厳格さが不正です` | packages/domain/src/notation/importer.ts:340 |
| `空の正規表現` | packages/domain/src/notation/safeRegex.ts:28 |
| `長すぎる正規表現（${REGEX_MAX_LENGTH} 文字まで）` | packages/domain/src/notation/safeRegex.ts:30 |
| `使えないフラグ: ${flags}` | packages/domain/src/notation/safeRegex.ts:31 |
| `処理が極端に遅くなるおそれのある正規表現（入れ子の繰り返し）` | packages/domain/src/notation/safeRegex.ts:33 |
| `正規表現として読めない: ${…}` | packages/domain/src/notation/safeRegex.ts:46 |
| `空の文字列に一致する正規表現（a* や (?:) など）は使えません` | packages/domain/src/notation/safeRegex.ts:51 |
| `見出しの行が見つかりません。1 行目に「局」「担当」などの列名を書いてください` | packages/domain/src/org/team.ts:419 |
| `局がありません` | packages/domain/src/org/team.ts:439 |
| `局が ${bureaus.length} つ書かれています。担当が属する局は 1 つだけ書いてください` | packages/domain/src/org/team.ts:442 |
| `${label}の名前は ${TEAM_NAME_MAX} 文字までです` | packages/domain/src/org/team.ts:449 |
| `順「${orderText}」を整数として読めません` | packages/domain/src/org/team.ts:454 |
| `絵文字「${emoji}」が長すぎます` | packages/domain/src/org/team.ts:457 |
| `1 回に取り込めるのは ${TEAM_MAX} 行までです` | packages/domain/src/org/team.ts:472 |
| `取り込む行がありません` | packages/domain/src/org/team.ts:474 |
| `サイズ不一致: 申告 ${item.declaredSize} / 実体 ${meta.size}` | packages/domain/src/revision/UploadSession.ts:171 |
| `${…} では${…}から形式を選んでください（「${…}」は使えません）` | packages/domain/src/social/post.ts:162 |
| `本文を ${…} 文字減らしてください（上限 ${lim.bodyMax} 文字）` | packages/domain/src/social/post.ts:173 |
| `ハッシュタグを ${…} 個減らしてください（上限 ${lim.hashtagsMax} 個）` | packages/domain/src/social/post.ts:180 |
| `画像を ${…} 枚減らしてください（${…}は ${max} 枚まで）` | packages/domain/src/social/post.ts:187 |
| `カルーセルにするには画像を 2 枚以上追加してください` | packages/domain/src/social/post.ts:193 |
| `Instagram の投稿には画像を 1 枚以上追加してください` | packages/domain/src/social/post.ts:199 |
| `本文を ${…} 減らしてください（上限 ${…}。日本語は 1 文字を 2、URL は 23 と数える近似）` | packages/domain/src/social/post.ts:207 |
| `画像を ${…} 枚減らしてください（X は ${socialLimits.x.imagesMax} 枚まで）` | packages/domain/src/social/post.ts:213 |
| `${…} 枚目（${img.fileName}）の代替テキストを入力してください` | packages/domain/src/social/post.ts:221 |
| `SNS アカウントのユーザー名を入力してください` | packages/domain/src/social/post.ts:228 |
| `${…} 枚目の画像のファイル名が重複しています` | packages/domain/src/social/post.ts:357 |
| `${…} 枚目の画像のファイルがありません` | packages/domain/src/social/post.ts:359 |
| `内容の記録に読めない画像があります` | packages/domain/src/social/post.ts:391 |
| `本文の添付がありません` | packages/domain/src/social/post.ts:392 |
| `内容の記録が添付と一致しません` | packages/domain/src/social/post.ts:400 |
| `「小ジャンル」（または「大ジャンル」「区分」）の列がありません` | packages/domain/src/work/bulkImport.ts:293 |
| `制作物名がありません` | packages/domain/src/work/bulkImport.ts:304 |
| `制作物名は ${WORK_TITLE_MAX} 文字までです（${title.length} 文字あります）` | packages/domain/src/work/bulkImport.ts:306 |
| `大ジャンル「${genreText}」が分かりません（${…}）` | packages/domain/src/work/bulkImport.ts:313 |
| `小ジャンル「${subText}」が分かりません` | packages/domain/src/work/bulkImport.ts:318 |
| `小ジャンル（または区分）がありません` | packages/domain/src/work/bulkImport.ts:324 |
| `区分は ${WORK_CATEGORY_MAX} 文字までです（${category.length} 文字あります）` | packages/domain/src/work/bulkImport.ts:326 |
| `年度「${yearText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:333 |
| `媒体「${mediaText}」が分かりません` | packages/domain/src/work/bulkImport.ts:343 |
| `媒体がありません（小ジャンルか媒体を書いてください）` | packages/domain/src/work/bulkImport.ts:346 |
| `制作者がありません` | packages/domain/src/work/bulkImport.ts:350 |
| `校了者がありません` | packages/domain/src/work/bulkImport.ts:352 |
| `校了とみなす人数「${quorumText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:356 |
| `校了とみなす人数は 1 以上、校了者の数（${approvers.length} 人）以下です` | packages/domain/src/work/bulkImport.ts:361 |
| `納期「${deadlineText}」を日付として読めません（例: 2026-11-14、2026年11月14日）` | packages/domain/src/work/bulkImport.ts:368 |
| `納期が過ぎています` | packages/domain/src/work/bulkImport.ts:370 |
| `入稿日・投稿日・印刷日「${publishText}」を日付として読めません` | packages/domain/src/work/bulkImport.ts:375 |
| `入稿の有無「${printerText}」が分かりません（Yes / No）` | packages/domain/src/work/bulkImport.ts:380 |
| `印刷する部数/枚数/個数「${quantityText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:385 |
| `制作日数「${daysText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:388 |
| `サイズ・尺は ${WORK_SIZE_MAX} 文字までです` | packages/domain/src/work/bulkImport.ts:392 |
| `タグが多すぎるか、長すぎます（20 個・各 30 文字まで）` | packages/domain/src/work/bulkImport.ts:398 |
| `機密区分「${confText}」が分かりません（通常・非公開）` | packages/domain/src/work/bulkImport.ts:410 |
| `担当（主管担当）は 1 つだけ書いてください` | packages/domain/src/work/bulkImport.ts:413 |
| `制作担当は 1 つだけ書いてください（あとから変更できます）` | packages/domain/src/work/bulkImport.ts:418 |
| `制作担当は ${maxProduction} つまでです` | packages/domain/src/work/bulkImport.ts:419 |
| `1 回に取り込めるのは ${WORK_IMPORT_MAX_ROWS} 行までです（${rows.length} 行あります）。ファイルを分けてください` | packages/domain/src/work/bulkImport.ts:454 |
| `取り込む行がありません` | packages/domain/src/work/bulkImport.ts:456 |
| `校了者「${m.key}」は制作者でもあります。制作者は校了者にできません（別の人を校了者にしてください）` | packages/domain/src/work/bulkImport.ts:615 |
| `制作物 ID「${row.legacyId}」の制作物がすでにあります` | packages/domain/src/work/bulkImport.ts:632 |
| `制作物 ID「${row.legacyId}」が CSV の中で重なっています` | packages/domain/src/work/bulkImport.ts:634 |

## 共通の表示名

227 件（213 行）

| 文字列 | 場所 |
| --- | --- |
| `（不明なユーザー）` | apps/convex/convex/lib/reactions.ts:12 |
| `（不明なユーザー）` | apps/convex/convex/lib/users.ts:29 |
| `システム` | apps/convex/convex/lib/users.ts:42,47 |
| `委員` | apps/convex/convex/presence.ts:43 |
| `（不明なユーザー）` | apps/convex/convex/works.ts:512,517 |
| `自動校正の未確認のコメント ${openBot} 件を残して校了${…}` | packages/application/src/usecases/approvals.ts:151 |
| `校了者` | packages/application/src/usecases/approvals.ts:166,217 |
| `確認済み` | packages/application/src/usecases/comments.ts:81 |
| `採用` | packages/application/src/usecases/comments.ts:82 |
| `不採用` | packages/application/src/usecases/comments.ts:83 |
| `次版へ持ち越し` | packages/application/src/usecases/comments.ts:84 |
| `反映済み` | packages/application/src/usecases/comments.ts:85 |
| `（添付ファイル ${count} 件）` | packages/application/src/usecases/comments.ts:110 |
| `${t.acceptingLabel}が受付中` | packages/application/src/usecases/dashboard.ts:422 |
| `カテゴリ ${draft.categoryCode} を編集する権限がありません` | packages/application/src/usecases/notation.ts:414 |
| `移動元のカテゴリを編集する権限がありません` | packages/application/src/usecases/notation.ts:430 |
| `取り込み` | packages/application/src/usecases/notation.ts:436 |
| `提案 ${p.id} を承認` | packages/application/src/usecases/notation.ts:775 |
| `制作物を登録・主管担当として管理できる（制作統括・主管担当）` | packages/domain/src/acl/OrgPermission.ts:27 |
| `版に校正者を割り当てられる（制作統括・主管担当）` | packages/domain/src/acl/OrgPermission.ts:31 |
| `校了者を決められる（制作物の登録と、校了者・校了とみなす人数の変更）` | packages/domain/src/acl/OrgPermission.ts:35 |
| `(?:[ー!〜♪☆★♡♥。、.,]\uFE0F?\|${EMOJI})` | packages/domain/src/comment/nature.ts:87 |
| `(?:とても\|すごく\|本当に\|ほんとうに\|ほんとに\|めっちゃ\|大変\|たいへん)?` | packages/domain/src/comment/nature.ts:92 |
| `お(?:つかれ\|疲れ)(?:さま\|様)?(?:です\|でした)?` | packages/domain/src/comment/nature.ts:94 |
| `(?:ありがとう?\|有難う\|有り難う)(?:ござい(?:ます\|ました))?` | packages/domain/src/comment/nature.ts:95 |
| `(?:いい\|良い\|よい)(?:です)?ね` | packages/domain/src/comment/nature.ts:96 |
| `いい感じ(?:です)?ね?` | packages/domain/src/comment/nature.ts:97 |
| `(?:素敵\|すてき\|ステキ)(?:です)?ね?` | packages/domain/src/comment/nature.ts:98 |
| `最高(?:です)?ね?` | packages/domain/src/comment/nature.ts:99 |
| `文章` | packages/domain/src/document/DocumentDraft.ts:50 |
| `SNS 投稿` | packages/domain/src/document/DocumentDraft.ts:51 |
| `「${…}」について` | packages/domain/src/feedback/feedback.ts:112 |
| `ファイル ${input.fileCount} 件` | packages/domain/src/feedback/feedback.ts:113 |
| `相談` | packages/domain/src/feedback/feedback.ts:113 |
| `FB から移行` | packages/domain/src/feedback/migration.ts:33 |
| `AI 校正は設定されていません（API キー未設定または無効）` | packages/domain/src/notation/aiAssist.ts:34 |
| `非公開・取扱注意の制作物では AI 校正を使えません（外部に送らないため）` | packages/domain/src/notation/aiAssist.ts:36 |
| `AI の候補` | packages/domain/src/notation/aiAssist.ts:72 |
| `自動校正` | packages/domain/src/notation/autoProofread.ts:18 |
| `【要確認】` | packages/domain/src/notation/autoProofread.ts:115 |
| `例外: ${f.exceptionNote}` | packages/domain/src/notation/autoProofread.ts:117 |
| `${lead}${head} ${reason}${ex} （表記ルール ${f.ruleId} 改訂 ${f.ruleRevision}）` | packages/domain/src/notation/autoProofread.ts:118 |
| `カテゴリ` | packages/domain/src/notation/importer.ts:353 |
| `項目名` | packages/domain/src/notation/importer.ts:354 |
| `統一表記` | packages/domain/src/notation/importer.ts:355 |
| `誤表記` | packages/domain/src/notation/importer.ts:356 |
| `正規表現` | packages/domain/src/notation/importer.ts:357 |
| `例外` | packages/domain/src/notation/importer.ts:358 |
| `備考` | packages/domain/src/notation/importer.ts:359 |
| `英語表記` | packages/domain/src/notation/importer.ts:360 |
| `中国語表記` | packages/domain/src/notation/importer.ts:361 |
| `年度` | packages/domain/src/notation/importer.ts:362 |
| `厳格さ` | packages/domain/src/notation/importer.ts:363 |
| `有効` | packages/domain/src/notation/importer.ts:364,387 |
| `必須` | packages/domain/src/notation/importer.ts:367 |
| `推奨` | packages/domain/src/notation/importer.ts:368 |
| `要確認` | packages/domain/src/notation/importer.ts:369 |
| `無効` | packages/domain/src/notation/importer.ts:387 |
| `新しい表記ルールの提案` | packages/domain/src/notation/proposal.ts:75 |
| `表記ルールの変更の提案` | packages/domain/src/notation/proposal.ts:76 |
| `誤表記の報告` | packages/domain/src/notation/proposal.ts:77 |
| `日本語` | packages/domain/src/notation/rule.ts:11 |
| `英語` | packages/domain/src/notation/rule.ts:12 |
| `中国語` | packages/domain/src/notation/rule.ts:13 |
| `必須` | packages/domain/src/notation/rule.ts:20 |
| `推奨` | packages/domain/src/notation/rule.ts:21 |
| `要確認` | packages/domain/src/notation/rule.ts:22 |
| `固有名詞・文法` | packages/domain/src/notation/rule.ts:86 |
| `団体名・企画名などの固有名詞と、文法上の表記` | packages/domain/src/notation/rule.ts:87 |
| `日本語頻出単語` | packages/domain/src/notation/rule.ts:94 |
| `よく使う語の表記（ひらがな・漢字の使い分けなど）` | packages/domain/src/notation/rule.ts:95 |
| `地名` | packages/domain/src/notation/rule.ts:102 |
| `キャンパス・建物・地名の表記` | packages/domain/src/notation/rule.ts:103 |
| `企画対応` | packages/domain/src/notation/rule.ts:110,145 |
| `企画向けの文書。A の一般ルールも適用する` | packages/domain/src/notation/rule.ts:111 |
| `文書` | packages/domain/src/notation/rule.ts:118,146 |
| `委員会の公式文書。独自の例外がある` | packages/domain/src/notation/rule.ts:119 |
| `委員会企画` | packages/domain/src/notation/rule.ts:126,147 |
| `委員会が主催する企画の制作物` | packages/domain/src/notation/rule.ts:127 |
| `めい` | packages/domain/src/notation/rule.ts:134 |
| `めい語（必須ルールと推奨ルールを区別する）` | packages/domain/src/notation/rule.ts:135 |
| `一般` | packages/domain/src/notation/rule.ts:144 |
| `めい語` | packages/domain/src/notation/rule.ts:148 |
| `局` | packages/domain/src/org/team.ts:445 |
| `担当` | packages/domain/src/org/team.ts:446 |
| `写真（肖像・権利）` | packages/domain/src/review/RequiredCheck.ts:14 |
| `めい（人名・団体名）` | packages/domain/src/review/RequiredCheck.ts:15 |
| `外国語` | packages/domain/src/review/RequiredCheck.ts:16 |
| `規則・公式文書` | packages/domain/src/review/RequiredCheck.ts:17 |
| `デザイン` | packages/domain/src/review/RequiredCheck.ts:18 |
| `その他` | packages/domain/src/review/RequiredCheck.ts:19 |
| `Illustrator（PDF 互換）` | packages/domain/src/revision/Artifact.ts:160 |
| `画像` | packages/domain/src/revision/Artifact.ts:161 |
| `文章` | packages/domain/src/revision/Artifact.ts:162 |
| `動画` | packages/domain/src/revision/Artifact.ts:163 |
| `外部リンク` | packages/domain/src/revision/Artifact.ts:164 |
| `ファイル` | packages/domain/src/revision/Artifact.ts:166 |
| `0版（ラフ）` | packages/domain/src/revision/Revision.ts:214 |
| `0版（ラフ・${…}回目）` | packages/domain/src/revision/Revision.ts:214 |
| `第${revision.sequence}版` | packages/domain/src/revision/Revision.ts:215 |
| `日` | packages/domain/src/shared/deadline.ts:18 |
| `月` | packages/domain/src/shared/deadline.ts:18 |
| `火` | packages/domain/src/shared/deadline.ts:18 |
| `水` | packages/domain/src/shared/deadline.ts:18 |
| `木` | packages/domain/src/shared/deadline.ts:18 |
| `金` | packages/domain/src/shared/deadline.ts:18 |
| `土` | packages/domain/src/shared/deadline.ts:18 |
| `${label} まで` | packages/domain/src/shared/deadline.ts:113 |
| `フィード（1 枚）` | packages/domain/src/social/post.ts:21 |
| `カルーセル（複数枚）` | packages/domain/src/social/post.ts:22 |
| `ストーリーズ` | packages/domain/src/social/post.ts:23 |
| `ポスト` | packages/domain/src/social/post.ts:24 |
| `（ほか ${…} 枚）` | packages/domain/src/social/post.ts:339 |
| `${…} 枚目の画像を読み込んでいます${more}。読み込みが終わってから提出してください。` | packages/domain/src/social/post.ts:341 |
| `${…} 枚目の画像「${first.image.fileName}」がこの端末にありません${more}。選び直してから提出してください。` | packages/domain/src/social/post.ts:342 |
| `内容の記録が渡されていません` | packages/domain/src/social/post.ts:377 |
| `内容の記録の添付がありません` | packages/domain/src/social/post.ts:378 |
| `内容の記録を読めません` | packages/domain/src/social/post.ts:386 |
| `本文` | packages/domain/src/social/postAnchor.ts:223 |
| `${…} 枚目の画像` | packages/domain/src/social/postAnchor.ts:223 |
| `フレーム: ${…}` | packages/domain/src/web/figma.ts:130 |
| `幅 ${w}px` | packages/domain/src/web/webProof.ts:129 |
| `制作物名` | packages/domain/src/work/bulkImport.ts:53 |
| `制作物 ID` | packages/domain/src/work/bulkImport.ts:59 |
| `大ジャンル` | packages/domain/src/work/bulkImport.ts:65 |
| `小ジャンル` | packages/domain/src/work/bulkImport.ts:69 |
| `区分` | packages/domain/src/work/bulkImport.ts:70 |
| `媒体` | packages/domain/src/work/bulkImport.ts:71 |
| `目的・用途` | packages/domain/src/work/bulkImport.ts:74 |
| `担当` | packages/domain/src/work/bulkImport.ts:80 |
| `制作担当` | packages/domain/src/work/bulkImport.ts:86,623 |
| `関係担当` | packages/domain/src/work/bulkImport.ts:92,624 |
| `制作者` | packages/domain/src/work/bulkImport.ts:96,601 |
| `関係者` | packages/domain/src/work/bulkImport.ts:97,603 |
| `主管` | packages/domain/src/work/bulkImport.ts:98,602 |
| `校了者` | packages/domain/src/work/bulkImport.ts:101,604 |
| `校了とみなす人数` | packages/domain/src/work/bulkImport.ts:107 |
| `納期` | packages/domain/src/work/bulkImport.ts:111 |
| `入稿日・投稿日・印刷日` | packages/domain/src/work/bulkImport.ts:114 |
| `入稿の有無` | packages/domain/src/work/bulkImport.ts:120 |
| `印刷する部数/枚数/個数` | packages/domain/src/work/bulkImport.ts:126 |
| `サイズ・尺` | packages/domain/src/work/bulkImport.ts:132 |
| `制作日数` | packages/domain/src/work/bulkImport.ts:138 |
| `タグ` | packages/domain/src/work/bulkImport.ts:142 |
| `機密区分` | packages/domain/src/work/bulkImport.ts:145 |
| `表記カテゴリ` | packages/domain/src/work/bulkImport.ts:151 |
| `年度` | packages/domain/src/work/bulkImport.ts:155 |
| `見出しの行が見つかりません。1 行目に「制作物名」などの列名を書いてください（雛形を書き出せます）` | packages/domain/src/work/bulkImport.ts:281 |
| `必須の列がありません: ${…}` | packages/domain/src/work/bulkImport.ts:286 |
| `${label}「${m.key}」に当たる人が ${m.candidates.length} 人います。メールアドレスで書いてください` | packages/domain/src/work/bulkImport.ts:562 |
| `${label}「${m.key}」が見つかりません（一度サインインした人だけ指定できます）` | packages/domain/src/work/bulkImport.ts:563 |
| `${label}「${m.key}」に当たる担当が ${…} つあります。「局 › 担当」の形で書いてください` | packages/domain/src/work/bulkImport.ts:569 |
| `${label}「${m.key}」が見つかりません（管理画面の組織に登録した局・担当を「局 › 担当」の形で書いてください）` | packages/domain/src/work/bulkImport.ts:570 |
| `担当（主管担当）` | packages/domain/src/work/bulkImport.ts:619 |
| `グラフィック` | packages/domain/src/work/metadata.ts:16 |
| `映像` | packages/domain/src/work/metadata.ts:18,69 |
| `日本語文章` | packages/domain/src/work/metadata.ts:19 |
| `外国語文章` | packages/domain/src/work/metadata.ts:20 |
| `デジタル画像（SNS投稿用画像）` | packages/domain/src/work/metadata.ts:42 |
| `デジタル画像（Web関連画像）` | packages/domain/src/work/metadata.ts:48 |
| `デジタル画像（YouTube）` | packages/domain/src/work/metadata.ts:54 |
| `デジタル画像（その他）` | packages/domain/src/work/metadata.ts:58 |
| `印刷物（紙・ビラ）` | packages/domain/src/work/metadata.ts:59 |
| `印刷物（その他）` | packages/domain/src/work/metadata.ts:60 |
| `印刷物（のぼり・ヘッダー）` | packages/domain/src/work/metadata.ts:61 |
| `印刷物（冊子）` | packages/domain/src/work/metadata.ts:62 |
| `立体装飾物` | packages/domain/src/work/metadata.ts:63 |
| `印刷物（大判印刷物）` | packages/domain/src/work/metadata.ts:64 |
| `印刷物（装飾物）` | packages/domain/src/work/metadata.ts:65 |
| `グッズ` | packages/domain/src/work/metadata.ts:66 |
| `リソース・アイコン` | packages/domain/src/work/metadata.ts:67 |
| `その他グラフィック` | packages/domain/src/work/metadata.ts:68 |
| `広報文` | packages/domain/src/work/metadata.ts:70 |
| `企画詳細文` | packages/domain/src/work/metadata.ts:71 |
| `web原稿` | packages/domain/src/work/metadata.ts:72 |
| `フォーム` | packages/domain/src/work/metadata.ts:73 |
| `その他文章` | packages/domain/src/work/metadata.ts:74 |
| `webデザイン` | packages/domain/src/work/metadata.ts:75 |
| `委員会システム画面` | packages/domain/src/work/metadata.ts:76 |
| `マスター` | packages/domain/src/work/metadata.ts:153 |
| `流し込み` | packages/domain/src/work/metadata.ts:154 |
| `公式パンフ` | packages/domain/src/work/metadata.ts:155 |
| `1次公開` | packages/domain/src/work/metadata.ts:156 |
| `2次公開` | packages/domain/src/work/metadata.ts:157 |
| `art_好きあつめ` | packages/domain/src/work/metadata.ts:158 |
| `art_屋内` | packages/domain/src/work/metadata.ts:159 |
| `写真の使用` | packages/domain/src/work/metadata.ts:218 |
| `めいの使用` | packages/domain/src/work/metadata.ts:219 |
| `デザイン指針外の色の使用` | packages/domain/src/work/metadata.ts:220 |
| `テーマフォントを使用しているか` | packages/domain/src/work/metadata.ts:238 |
| `サイズ、位置、色のバランスなどは適切ですか？` | packages/domain/src/work/metadata.ts:239 |
| `個人ではなく委員会のアウトプットであることは意識できていますか？` | packages/domain/src/work/metadata.ts:242 |
| `制作方針と校正者に求めていること（迷っている点や特にこだわっている部分など）がわかるようにコメントしていますか？` | packages/domain/src/work/metadata.ts:247 |
| `（文章制作物のみ）表記統一システムを通し、表記統一と異なる表記は適宜修正していますか？` | packages/domain/src/work/metadata.ts:251 |
| `下書き` | packages/domain/src/work/workStats.ts:137 |
| `進行中` | packages/domain/src/work/workStats.ts:138 |
| `保留` | packages/domain/src/work/workStats.ts:139 |
| `校了` | packages/domain/src/work/workStats.ts:140 |
| `中止` | packages/domain/src/work/workStats.ts:141 |
| `制作物ID` | packages/domain/src/work/workStats.ts:145 |
| `制作物名` | packages/domain/src/work/workStats.ts:146 |
| `主管担当` | packages/domain/src/work/workStats.ts:147 |
| `制作担当` | packages/domain/src/work/workStats.ts:148 |
| `状態` | packages/domain/src/work/workStats.ts:149 |
| `版の数` | packages/domain/src/work/workStats.ts:150 |
| `初回提出日` | packages/domain/src/work/workStats.ts:151 |
| `校了日` | packages/domain/src/work/workStats.ts:152 |
| `校了までの日数` | packages/domain/src/work/workStats.ts:153 |
| `コメント数` | packages/domain/src/work/workStats.ts:154 |
| `版ごとのコメント数` | packages/domain/src/work/workStats.ts:155 |
| `不採用` | packages/domain/src/work/workStats.ts:156 |
| `持ち越し` | packages/domain/src/work/workStats.ts:157 |
| `不採用・持ち越しの理由` | packages/domain/src/work/workStats.ts:158 |

