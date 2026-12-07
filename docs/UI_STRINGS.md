# 画面の文字列の一覧

このファイルは `node scripts/ui-strings.mjs` が作る。手で編集しない。古いかどうかは `node scripts/ui-strings.mjs --check` で確かめる。

合計 2896 件（同じファイルの同じ文字列をまとめて 2600 行）。

画面に出うる日本語の文字列だけを拾う。コメント・テスト・デモのシード・ログ・比較や検索に使うだけの文字列は含めない。`${…}` は実行時に値が入る場所。場所の `path:行` が複数あるときは、同じファイルの複数の行に同じ文字列がある。

## 画面 routes/_app.tsx

21 件（17 行）

| 文字列 | 場所 |
| --- | --- |
| `制作` | apps/web/src/routes/_app.tsx:154 |
| `校正` | apps/web/src/routes/_app.tsx:155 |
| `制作物` | apps/web/src/routes/_app.tsx:156 |
| `表記ルール` | apps/web/src/routes/_app.tsx:160 |
| `管理` | apps/web/src/routes/_app.tsx:163 |
| `${it.label}（やること ${checkTodo} 件）` | apps/web/src/routes/_app.tsx:184 |
| `版を提出` | apps/web/src/routes/_app.tsx:233 |
| `新しく書く` | apps/web/src/routes/_app.tsx:234 |
| `作成` | apps/web/src/routes/_app.tsx:239,240,245,429 |
| `アカウント: ${me.name}` | apps/web/src/routes/_app.tsx:258 |
| `アバターを変更` | apps/web/src/routes/_app.tsx:270 |
| `通知の設定` | apps/web/src/routes/_app.tsx:282 |
| `アプリとしてインストール` | apps/web/src/routes/_app.tsx:300 |
| `サインアウト` | apps/web/src/routes/_app.tsx:307 |
| `主要ナビゲーション` | apps/web/src/routes/_app.tsx:331,457 |
| `メニューを閉じる` | apps/web/src/routes/_app.tsx:336 |
| `メニューを開く` | apps/web/src/routes/_app.tsx:336 |

## 画面 routes/_app/admin.tsx

43 件（36 行）

| 文字列 | 場所 |
| --- | --- |
| `制作物` | apps/web/src/routes/_app/admin.tsx:37 |
| `担当` | apps/web/src/routes/_app/admin.tsx:38 |
| `グループ` | apps/web/src/routes/_app/admin.tsx:39 |
| `ユーザー` | apps/web/src/routes/_app/admin.tsx:40,238 |
| `SNS アカウント` | apps/web/src/routes/_app/admin.tsx:41 |
| `監査ログ` | apps/web/src/routes/_app/admin.tsx:43,303 |
| `雛形を書き出す` | apps/web/src/routes/_app/admin.tsx:117 |
| `集計を書き出す` | apps/web/src/routes/_app/admin.tsx:119 |
| `管理` | apps/web/src/routes/_app/admin.tsx:123,138 |
| `この画面を開く権限がありません` | apps/web/src/routes/_app/admin.tsx:129 |
| `CSV で一括登録` | apps/web/src/routes/_app/admin.tsx:153 |
| `1 件ずつ登録` | apps/web/src/routes/_app/admin.tsx:156 |
| `書き出し` | apps/web/src/routes/_app/admin.tsx:161,162,172 |
| `制作物を読み込んでいます` | apps/web/src/routes/_app/admin.tsx:188 |
| `制作物がありません` | apps/web/src/routes/_app/admin.tsx:190 |
| `制作物ごとの権限` | apps/web/src/routes/_app/admin.tsx:192 |
| `個人の許可 ${w.activeGrantCount}` | apps/web/src/routes/_app/admin.tsx:212 |
| `名前・メールで検索` | apps/web/src/routes/_app/admin.tsx:228 |
| `ユーザー検索` | apps/web/src/routes/_app/admin.tsx:229 |
| `ユーザーを読み込んでいます` | apps/web/src/routes/_app/admin.tsx:234 |
| `一致するユーザーはいません` | apps/web/src/routes/_app/admin.tsx:236 |
| `・${u.generation} 代` | apps/web/src/routes/_app/admin.tsx:249 |
| `・システム管理者` | apps/web/src/routes/_app/admin.tsx:250 |
| `${u.name} の代を設定` | apps/web/src/routes/_app/admin.tsx:254 |
| `システム管理者` | apps/web/src/routes/_app/admin.tsx:266 |
| `${u.name} をシステム管理者にする` | apps/web/src/routes/_app/admin.tsx:271 |
| `直近 100 件の操作` | apps/web/src/routes/_app/admin.tsx:296 |
| `監査ログを読み込んでいます` | apps/web/src/routes/_app/admin.tsx:299 |
| `操作の記録はありません` | apps/web/src/routes/_app/admin.tsx:301 |
| `閉じる` | apps/web/src/routes/_app/admin.tsx:328,333,338 |
| `権限: ${aclFor?.title}` | apps/web/src/routes/_app/admin.tsx:329 |
| `${genFor?.name} の代` | apps/web/src/routes/_app/admin.tsx:339 |
| `代` | apps/web/src/routes/_app/admin.tsx:341 |
| `例: 100。空にすると消します` | apps/web/src/routes/_app/admin.tsx:341 |
| `キャンセル` | apps/web/src/routes/_app/admin.tsx:354 |
| `保存` | apps/web/src/routes/_app/admin.tsx:361 |

## 画面 routes/_app/check.tsx

32 件（26 行）

| 文字列 | 場所 |
| --- | --- |
| `校正する` | apps/web/src/routes/_app/check.tsx:45 |
| `確認する` | apps/web/src/routes/_app/check.tsx:46 |
| `校了する` | apps/web/src/routes/_app/check.tsx:47 |
| `見る` | apps/web/src/routes/_app/check.tsx:52,199 |
| `続ける` | apps/web/src/routes/_app/check.tsx:52 |
| `専門確認` | apps/web/src/routes/_app/check.tsx:58 |
| `校了・${p.done}/${p.total} 人が宣言済み` | apps/web/src/routes/_app/check.tsx:59 |
| `校了` | apps/web/src/routes/_app/check.tsx:59 |
| `校正` | apps/web/src/routes/_app/check.tsx:61,124,134 |
| `校正者 ${p.done}/${p.total} 完了` | apps/web/src/routes/_app/check.tsx:62 |
| `未解決のコメント ${item.count}` | apps/web/src/routes/_app/check.tsx:63 |
| `未着手` | apps/web/src/routes/_app/check.tsx:69 |
| `確認中` | apps/web/src/routes/_app/check.tsx:69 |
| `完了` | apps/web/src/routes/_app/check.tsx:69 |
| `未着手の校正はありません` | apps/web/src/routes/_app/check.tsx:71 |
| `確認中の校正はありません` | apps/web/src/routes/_app/check.tsx:72 |
| `完了した校正はありません` | apps/web/src/routes/_app/check.tsx:73 |
| `校正を読み込んでいます` | apps/web/src/routes/_app/check.tsx:125 |
| `校正の表示` | apps/web/src/routes/_app/check.tsx:136 |
| `確認中 ${groups.doing.length} 件` | apps/web/src/routes/_app/check.tsx:150 |
| `校正（${…}）` | apps/web/src/routes/_app/check.tsx:155 |
| `校正期日` | apps/web/src/routes/_app/check.tsx:162,179,197 |
| `割り当てる` | apps/web/src/routes/_app/check.tsx:172,181 |
| `校正者がいません` | apps/web/src/routes/_app/check.tsx:179 |
| `ピン留め` | apps/web/src/routes/_app/check.tsx:189 |
| `納期` | apps/web/src/routes/_app/check.tsx:197 |

## 画面 routes/_app/feedback/$threadId.tsx

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `読み込んでいます` | apps/web/src/routes/_app/feedback/$threadId.tsx:17 |

## 画面 routes/_app/index.tsx

2 件（2 行）

| 文字列 | 場所 |
| --- | --- |
| `サインインしています` | apps/web/src/routes/_app/index.tsx:28 |
| `読み込んでいます` | apps/web/src/routes/_app/index.tsx:42 |

## 画面 routes/_app/make.tsx

38 件（30 行）

| 文字列 | 場所 |
| --- | --- |
| `対応する` | apps/web/src/routes/_app/make.tsx:42 |
| `版を提出` | apps/web/src/routes/_app/make.tsx:43 |
| `見る` | apps/web/src/routes/_app/make.tsx:44,230,298 |
| `制作の表示` | apps/web/src/routes/_app/make.tsx:127 |
| `進行中` | apps/web/src/routes/_app/make.tsx:132 |
| `下書き` | apps/web/src/routes/_app/make.tsx:133,254 |
| `校了済み` | apps/web/src/routes/_app/make.tsx:134,290 |
| `校正者が未割り当て` | apps/web/src/routes/_app/make.tsx:142 |
| `校正 ${r.reviewersDone}/${r.reviewersTotal} 人完了` | apps/web/src/routes/_app/make.tsx:144 |
| `専門確認 ${r.checksPending}` | apps/web/src/routes/_app/make.tsx:145 |
| `校了 ${r.approvalDeclared}/${r.approvalQuorum}` | apps/web/src/routes/_app/make.tsx:146 |
| `制作を読み込んでいます` | apps/web/src/routes/_app/make.tsx:152,323 |
| `進行中の制作物はありません` | apps/web/src/routes/_app/make.tsx:160 |
| `今すぐ` | apps/web/src/routes/_app/make.tsx:166 |
| `未対応のコメント ${x.toRespond}` | apps/web/src/routes/_app/make.tsx:176 |
| `校正期日` | apps/web/src/routes/_app/make.tsx:177,210 |
| `${…}は受付終了` | apps/web/src/routes/_app/make.tsx:183 |
| `この版` | apps/web/src/routes/_app/make.tsx:183 |
| `納期` | apps/web/src/routes/_app/make.tsx:184,211,263 |
| `校正中` | apps/web/src/routes/_app/make.tsx:201 |
| `自分宛てのコメント` | apps/web/src/routes/_app/make.tsx:223 |
| `下書きを読み込んでいます` | apps/web/src/routes/_app/make.tsx:241 |
| `下書きはありません` | apps/web/src/routes/_app/make.tsx:246 |
| `新しく書く` | apps/web/src/routes/_app/make.tsx:249 |
| `${…}・下書き「${…}」・${…} 文字` | apps/web/src/routes/_app/make.tsx:261 |
| `無題` | apps/web/src/routes/_app/make.tsx:261 |
| `続きを書く` | apps/web/src/routes/_app/make.tsx:265 |
| `校了済みを読み込んでいます` | apps/web/src/routes/_app/make.tsx:281 |
| `校了した制作物はありません` | apps/web/src/routes/_app/make.tsx:286 |
| `制作` | apps/web/src/routes/_app/make.tsx:318 |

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

## 画面 routes/_app/works/$workId/detail.tsx

15 件（14 行）

| 文字列 | 場所 |
| --- | --- |
| `コメントを読み込んでいます` | apps/web/src/routes/_app/works/$workId/detail.tsx:19 |
| `コメントはありません` | apps/web/src/routes/_app/works/$workId/detail.tsx:24 |
| `制作物` | apps/web/src/routes/_app/works/$workId/detail.tsx:43 |
| `ラフ` | apps/web/src/routes/_app/works/$workId/detail.tsx:54 |
| `版 ${acceptingRev.sequence}` | apps/web/src/routes/_app/works/$workId/detail.tsx:55 |
| `制作物を読み込んでいます` | apps/web/src/routes/_app/works/$workId/detail.tsx:68 |
| `進行` | apps/web/src/routes/_app/works/$workId/detail.tsx:70 |
| `未提出` | apps/web/src/routes/_app/works/$workId/detail.tsx:71 |
| `校正中` | apps/web/src/routes/_app/works/$workId/detail.tsx:72 |
| `校了` | apps/web/src/routes/_app/works/$workId/detail.tsx:73 |
| `プレビュー` | apps/web/src/routes/_app/works/$workId/detail.tsx:79 |
| `提出された版がありません` | apps/web/src/routes/_app/works/$workId/detail.tsx:84 |
| `校正画面を開く` | apps/web/src/routes/_app/works/$workId/detail.tsx:88 |
| `コメント` | apps/web/src/routes/_app/works/$workId/detail.tsx:91,92 |

## 画面 routes/_app/works/index.tsx

41 件（35 行）

| 文字列 | 場所 |
| --- | --- |
| `校正期日順` | apps/web/src/routes/_app/works/index.tsx:41 |
| `校了目標日順` | apps/web/src/routes/_app/works/index.tsx:42 |
| `制作物名順` | apps/web/src/routes/_app/works/index.tsx:43 |
| `状態順` | apps/web/src/routes/_app/works/index.tsx:44 |
| `担当順` | apps/web/src/routes/_app/works/index.tsx:45 |
| `制作担当順` | apps/web/src/routes/_app/works/index.tsx:46 |
| `担当` | apps/web/src/routes/_app/works/index.tsx:48,347 |
| `制作担当` | apps/web/src/routes/_app/works/index.tsx:48 |
| `制作者` | apps/web/src/routes/_app/works/index.tsx:50 |
| `校了者` | apps/web/src/routes/_app/works/index.tsx:50 |
| `制作物` | apps/web/src/routes/_app/works/index.tsx:171 |
| `制作物を登録` | apps/web/src/routes/_app/works/index.tsx:175,176 |
| `ピン留めのフィルター` | apps/web/src/routes/_app/works/index.tsx:190 |
| `ピン留め` | apps/web/src/routes/_app/works/index.tsx:196 |
| `状態のフィルター` | apps/web/src/routes/_app/works/index.tsx:200 |
| `担当のフィルター` | apps/web/src/routes/_app/works/index.tsx:214 |
| `大ジャンル` | apps/web/src/routes/_app/works/index.tsx:238,242 |
| `大ジャンルのフィルター: ${…}` | apps/web/src/routes/_app/works/index.tsx:239 |
| `指定なし` | apps/web/src/routes/_app/works/index.tsx:239,353,396 |
| `指定しない` | apps/web/src/routes/_app/works/index.tsx:247,358 |
| `フィルターを解除` | apps/web/src/routes/_app/works/index.tsx:269 |
| `並べ替え: ${…}` | apps/web/src/routes/_app/works/index.tsx:277 |
| `並べ替え` | apps/web/src/routes/_app/works/index.tsx:280 |
| `制作物を読み込んでいます` | apps/web/src/routes/_app/works/index.tsx:296 |
| `「${q}」に一致する制作物はありません` | apps/web/src/routes/_app/works/index.tsx:300 |
| `条件に合う制作物はありません` | apps/web/src/routes/_app/works/index.tsx:302 |
| `制作物がありません。「制作物を登録」から登録できます。` | apps/web/src/routes/_app/works/index.tsx:304 |
| `制作物がありません` | apps/web/src/routes/_app/works/index.tsx:305 |
| `制作` | apps/web/src/routes/_app/works/index.tsx:347 |
| `${…}のフィルター: ${…}` | apps/web/src/routes/_app/works/index.tsx:353 |
| `${t.name}（局全体）` | apps/web/src/routes/_app/works/index.tsx:363 |
| `${label}でフィルター: ${…}` | apps/web/src/routes/_app/works/index.tsx:396 |
| `閉じる` | apps/web/src/routes/_app/works/index.tsx:410 |
| `${label}でフィルター` | apps/web/src/routes/_app/works/index.tsx:413 |
| `選択を解除` | apps/web/src/routes/_app/works/index.tsx:436 |

## 画面 routes/_app/write.tsx

9 件（9 行）

| 文字列 | 場所 |
| --- | --- |
| `・納期 ${…}` | apps/web/src/routes/_app/write.tsx:31 |
| `新しく書く` | apps/web/src/routes/_app/write.tsx:34 |
| `制作物を選択してください` | apps/web/src/routes/_app/write.tsx:35 |
| `書ける制作物を読み込んでいます` | apps/web/src/routes/_app/write.tsx:37 |
| `いま書ける制作物はありません` | apps/web/src/routes/_app/write.tsx:41 |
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
| `テスト用のユーザーでサインイン` | apps/web/src/routes/signin.tsx:63 |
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

69 件（67 行）

| 文字列 | 場所 |
| --- | --- |
| `コメント ${t.index}` | apps/web/src/features/annotation/AnchorOverlay.tsx:32 |
| `コメントの位置` | apps/web/src/features/annotation/AnchorOverlay.tsx:272 |
| `フレーム ${…}` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:46 |
| `Figma のリンクがありません` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:85 |
| `Figma の最新の内容です。位置を指すなら取り込んだ画像にコメントしてください` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:93 |
| `Figma の表示の操作` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:95 |
| `フレーム` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:98 |
| `フレームを選ぶ` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:106 |
| `このフレームにコメント` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:142 |
| `Figma で開く` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:147 |
| `Figma の埋め込み: ${…}` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:153 |
| `このフレームのコメント ${here.length} 件` | apps/web/src/features/annotation/FigmaEmbedViewer.tsx:164 |
| `ビューアを読み込んでいます` | apps/web/src/features/annotation/lazyViewers.tsx:67 |
| `リンク（新しいタブ）: ${l.url}` | apps/web/src/features/annotation/PdfLinks.tsx:141 |
| `${target} ページへ移動` | apps/web/src/features/annotation/PdfLinks.tsx:153 |
| `ページ内のリンク` | apps/web/src/features/annotation/PdfLinks.tsx:153 |
| `PDF を読み込めませんでした。ファイルが壊れていないか確認してください。` | apps/web/src/features/annotation/PdfViewer.tsx:159 |
| `PDF の ${n} ページ目` | apps/web/src/features/annotation/PdfViewer.tsx:415 |
| `校正対象の文章` | apps/web/src/features/annotation/RichTextViewer.tsx:82 |
| `校正対象の文章（Shift＋矢印キーで範囲を選んでコメント）` | apps/web/src/features/annotation/TextViewer.tsx:245 |
| `このファイルを閲覧する権限がありません` | apps/web/src/features/annotation/useArtifactBlob.ts:82 |
| `この動画は再生できません。MP4 で出し直すか、ダウンロードしてください` | apps/web/src/features/annotation/VideoViewer.tsx:369 |
| `ダウンロード` | apps/web/src/features/annotation/VideoViewer.tsx:371 |
| `一時停止（Space）` | apps/web/src/features/annotation/VideoViewer.tsx:450 |
| `再生（Space）` | apps/web/src/features/annotation/VideoViewer.tsx:450 |
| `5 秒戻る（J）` | apps/web/src/features/annotation/VideoViewer.tsx:458 |
| `1 コマ戻る（←）` | apps/web/src/features/annotation/VideoViewer.tsx:463 |
| `1 コマ進む（→）` | apps/web/src/features/annotation/VideoViewer.tsx:466 |
| `5 秒進む（L）` | apps/web/src/features/annotation/VideoViewer.tsx:471 |
| `選んだ範囲を繰り返す` | apps/web/src/features/annotation/VideoViewer.tsx:481 |
| `繰り返し再生` | apps/web/src/features/annotation/VideoViewer.tsx:481 |
| `再生速度 ${rate} 倍` | apps/web/src/features/annotation/VideoViewer.tsx:488 |
| `再生速度` | apps/web/src/features/annotation/VideoViewer.tsx:493 |
| `${s} 倍` | apps/web/src/features/annotation/VideoViewer.tsx:503 |
| `音を出す（M）` | apps/web/src/features/annotation/VideoViewer.tsx:509 |
| `消音（M）` | apps/web/src/features/annotation/VideoViewer.tsx:509 |
| `全画面を終了（F）` | apps/web/src/features/annotation/VideoViewer.tsx:517 |
| `全画面（F）` | apps/web/src/features/annotation/VideoViewer.tsx:517 |
| `コメントの時点・範囲` | apps/web/src/features/annotation/VideoViewer.tsx:524 |
| `この時点にコメント（T）` | apps/web/src/features/annotation/VideoViewer.tsx:528 |
| `この時点にコメント` | apps/web/src/features/annotation/VideoViewer.tsx:532 |
| `範囲` | apps/web/src/features/annotation/VideoViewer.tsx:535 |
| `範囲の始めをここにする（I）` | apps/web/src/features/annotation/VideoViewer.tsx:539 |
| `ここから` | apps/web/src/features/annotation/VideoViewer.tsx:543 |
| `範囲の終わりをここにする（O）` | apps/web/src/features/annotation/VideoViewer.tsx:548 |
| `ここまで` | apps/web/src/features/annotation/VideoViewer.tsx:552 |
| `${…} から。終わりの位置で「ここまで」（O）` | apps/web/src/features/annotation/VideoViewer.tsx:557 |
| `範囲を外す` | apps/web/src/features/annotation/VideoViewer.tsx:563 |
| `ドラッグで範囲を選ぶ` | apps/web/src/features/annotation/VideoViewer.tsx:718 |
| `範囲の始め` | apps/web/src/features/annotation/VideoViewer.tsx:775 |
| `範囲の終わり` | apps/web/src/features/annotation/VideoViewer.tsx:775 |
| `なぞって範囲を選ぶ` | apps/web/src/features/annotation/VideoViewer.tsx:796 |
| `再生位置` | apps/web/src/features/annotation/VideoViewer.tsx:805 |
| `タブレット` | apps/web/src/features/annotation/WebLiveViewer.tsx:59 |
| `ライブ表示: ${label}（${spec.label}、${sizeText}）` | apps/web/src/features/annotation/WebLiveViewer.tsx:369 |
| `新しいタブで開く` | apps/web/src/features/annotation/WebLiveViewer.tsx:374,508,509 |
| `サイトを読み込んでいます` | apps/web/src/features/annotation/WebLiveViewer.tsx:417 |
| `公開中のサイトです。提出時の見た目は添付の画像で見てください` | apps/web/src/features/annotation/WebLiveViewer.tsx:428 |
| `ライブ表示の操作` | apps/web/src/features/annotation/WebLiveViewer.tsx:430 |
| `端末 ${spec.label}` | apps/web/src/features/annotation/WebLiveViewer.tsx:434 |
| `端末` | apps/web/src/features/annotation/WebLiveViewer.tsx:445 |
| `幅（px）` | apps/web/src/features/annotation/WebLiveViewer.tsx:474 |
| `縦向きにする` | apps/web/src/features/annotation/WebLiveViewer.tsx:491 |
| `横向きにする` | apps/web/src/features/annotation/WebLiveViewer.tsx:491 |
| `再読み込み` | apps/web/src/features/annotation/WebLiveViewer.tsx:500 |
| `このサイトはここに表示できません` | apps/web/src/features/annotation/WebLiveViewer.tsx:519 |
| `新しいタブで開くか、添付のスクリーンショットにコメントしてください` | apps/web/src/features/annotation/WebLiveViewer.tsx:521 |

## features/compare

72 件（60 行）

| 文字列 | 場所 |
| --- | --- |
| `比較（比較中）` | apps/web/src/features/compare/CompareButton.tsx:93 |
| `比較` | apps/web/src/features/compare/CompareButton.tsx:93,125 |
| `何と比較しますか` | apps/web/src/features/compare/CompareButton.tsx:130 |
| `比較中` | apps/web/src/features/compare/CompareButton.tsx:134 |
| `比較を終了` | apps/web/src/features/compare/CompareButton.tsx:137,190 |
| `比較中: ${target}` | apps/web/src/features/compare/CompareButton.tsx:138 |
| `この制作物の版` | apps/web/src/features/compare/CompareButton.tsx:144,148,195,199 |
| `ほかの版はありません` | apps/web/src/features/compare/CompareButton.tsx:146,197 |
| `ほかの制作物` | apps/web/src/features/compare/CompareButton.tsx:163,164,210 |
| `制作物を探して比較` | apps/web/src/features/compare/CompareButton.tsx:167 |
| `制作物を探して比較…` | apps/web/src/features/compare/CompareButton.tsx:213 |
| `別の制作物と比較` | apps/web/src/features/compare/CrossWorkPicker.tsx:70 |
| `閉じる` | apps/web/src/features/compare/CrossWorkPicker.tsx:76 |
| `制作物を探す` | apps/web/src/features/compare/CrossWorkPicker.tsx:91 |
| `比較する制作物を探す` | apps/web/src/features/compare/CrossWorkPicker.tsx:92 |
| `制作物を読み込んでいます` | apps/web/src/features/compare/CrossWorkPicker.tsx:99 |
| `「${text}」に合う制作物はありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:102 |
| `比較できる制作物はありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:102 |
| `比較する制作物` | apps/web/src/features/compare/CrossWorkPicker.tsx:105 |
| `最新 ${w.latestRevisionLabel}` | apps/web/src/features/compare/CrossWorkPicker.tsx:122 |
| `まだ版がありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:123 |
| `版を読み込んでいます` | apps/web/src/features/compare/CrossWorkPicker.tsx:137 |
| `この制作物にはまだ版がありません` | apps/web/src/features/compare/CrossWorkPicker.tsx:139 |
| `比較する版` | apps/web/src/features/compare/CrossWorkPicker.tsx:141 |
| `最新` | apps/web/src/features/compare/CrossWorkPicker.tsx:154 |
| `校了版` | apps/web/src/features/compare/CrossWorkPicker.tsx:156 |
| `キャンセル` | apps/web/src/features/compare/CrossWorkPicker.tsx:175 |
| `制作物を選び直す` | apps/web/src/features/compare/CrossWorkPicker.tsx:181 |
| `比較` | apps/web/src/features/compare/CrossWorkPicker.tsx:194 |
| `${leftLabel}（左）` | apps/web/src/features/compare/ImageSwipe.tsx:24 |
| `${rightLabel}（右）` | apps/web/src/features/compare/ImageSwipe.tsx:27 |
| `境目の位置` | apps/web/src/features/compare/ImageSwipe.tsx:40 |
| `高` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `中` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `低` | apps/web/src/features/compare/PageMappingDialog.tsx:9 |
| `閉じる` | apps/web/src/features/compare/PageMappingDialog.tsx:70 |
| `ページの対応` | apps/web/src/features/compare/PageMappingDialog.tsx:71 |
| `対応するページを選択してください。直した対応は次回も使います` | apps/web/src/features/compare/PageMappingDialog.tsx:74 |
| `${rightLabel} ${r} ページ` | apps/web/src/features/compare/PageMappingDialog.tsx:82 |
| `自動: ${auto.left} ページ（信頼度 ${…}）` | apps/web/src/features/compare/PageMappingDialog.tsx:85 |
| `自動: 対応なし` | apps/web/src/features/compare/PageMappingDialog.tsx:86 |
| `${leftLabel}のページ` | apps/web/src/features/compare/PageMappingDialog.tsx:89 |
| `対応なし（追加ページ）` | apps/web/src/features/compare/PageMappingDialog.tsx:94 |
| `${l} ページ` | apps/web/src/features/compare/PageMappingDialog.tsx:97 |
| `${leftLabel} の ${…} ページは新版に対応なし（削除）として扱います` | apps/web/src/features/compare/PageMappingDialog.tsx:108 |
| `同じページを 2 回選んでいます` | apps/web/src/features/compare/PageMappingDialog.tsx:111 |
| `自動の対応に戻す` | apps/web/src/features/compare/PageMappingDialog.tsx:115 |
| `キャンセル` | apps/web/src/features/compare/PageMappingDialog.tsx:121 |
| `保存` | apps/web/src/features/compare/PageMappingDialog.tsx:128 |
| `新版 ${pos.page} ページは旧版に対応するページがありません（追加）。同期を止めています` | apps/web/src/features/compare/useCompareSession.tsx:158 |
| `旧版 ${pos.page} ページは新版に対応するページがありません（削除）。同期を止めています` | apps/web/src/features/compare/useCompareSession.tsx:159 |
| `新版に対応するページなし（削除）` | apps/web/src/features/compare/useCompareSession.tsx:247 |
| `旧版に対応するページなし（追加）` | apps/web/src/features/compare/useCompareSession.tsx:248 |
| `${…} ${otherPage} ページへ移動` | apps/web/src/features/compare/useCompareSession.tsx:250 |
| `新版` | apps/web/src/features/compare/useCompareSession.tsx:250,252,254 |
| `旧版` | apps/web/src/features/compare/useCompareSession.tsx:250,252,254 |
| `${…} ${otherPage} ページ（手動）` | apps/web/src/features/compare/useCompareSession.tsx:252 |
| `${…} ${otherPage} ページ（推定・${…}）` | apps/web/src/features/compare/useCompareSession.tsx:254 |
| `中` | apps/web/src/features/compare/useCompareSession.tsx:254 |
| `低` | apps/web/src/features/compare/useCompareSession.tsx:254 |

## features/editor

307 件（242 行）

| 文字列 | 場所 |
| --- | --- |
| `校正を完了` | apps/web/src/features/editor/CompleteReviewButton.tsx:56,59 |
| `閉じる` | apps/web/src/features/editor/CompleteReviewButton.tsx:58 |
| `メッセージ（任意）` | apps/web/src/features/editor/CompleteReviewButton.tsx:61 |
| `位置なしのコメントとして投稿します` | apps/web/src/features/editor/CompleteReviewButton.tsx:61 |
| `キャンセル` | apps/web/src/features/editor/CompleteReviewButton.tsx:72 |
| `完了` | apps/web/src/features/editor/CompleteReviewButton.tsx:79 |
| `紙面上` | apps/web/src/features/editor/Editor.tsx:108 |
| `サイドパネル` | apps/web/src/features/editor/Editor.tsx:109,926,1515,1526 |
| `位置なし` | apps/web/src/features/editor/Editor.tsx:145 |
| `${…} の範囲` | apps/web/src/features/editor/Editor.tsx:148 |
| `${…} の時点` | apps/web/src/features/editor/Editor.tsx:149 |
| `範囲` | apps/web/src/features/editor/Editor.tsx:156 |
| `位置` | apps/web/src/features/editor/Editor.tsx:156 |
| `${draft.page} ページの${what}` | apps/web/src/features/editor/Editor.tsx:158 |
| `画像の${what}` | apps/web/src/features/editor/Editor.tsx:158 |
| `表記ルールに提案` | apps/web/src/features/editor/Editor.tsx:507 |
| `SNS 投稿` | apps/web/src/features/editor/Editor.tsx:560 |
| `制作物を読み込んでいます` | apps/web/src/features/editor/Editor.tsx:650,1109 |
| `まだ版がありません${…}` | apps/web/src/features/editor/Editor.tsx:655 |
| `最初の版を提出` | apps/web/src/features/editor/Editor.tsx:662,667 |
| `版を読み込んでいます` | apps/web/src/features/editor/Editor.tsx:681 |
| `添付がありません` | apps/web/src/features/editor/Editor.tsx:682 |
| `ファイルを取得しています` | apps/web/src/features/editor/Editor.tsx:688 |
| `比較する添付がありません` | apps/web/src/features/editor/Editor.tsx:733 |
| `比較する版のファイルを取得しています` | apps/web/src/features/editor/Editor.tsx:735 |
| `全体へのコメント` | apps/web/src/features/editor/Editor.tsx:830,1259 |
| `コメントのフィルター` | apps/web/src/features/editor/Editor.tsx:833 |
| `人のコメント` | apps/web/src/features/editor/Editor.tsx:840 |
| `自動校正 ${botCount}` | apps/web/src/features/editor/Editor.tsx:847 |
| `解決済み ${resolvedCount}` | apps/web/src/features/editor/Editor.tsx:853 |
| `解決済みを表示` | apps/web/src/features/editor/Editor.tsx:853 |
| `コメントを表示する` | apps/web/src/features/editor/Editor.tsx:860,861,1271,1272 |
| `コメントを隠す` | apps/web/src/features/editor/Editor.tsx:860,861,1271,1272 |
| `前版の未解決コメント` | apps/web/src/features/editor/Editor.tsx:876 |
| `前版の未解決コメント ${carryCandidates.length}` | apps/web/src/features/editor/Editor.tsx:877 |
| `この版へ持ち越す` | apps/web/src/features/editor/Editor.tsx:891 |
| `版を提出するとコメントできます` | apps/web/src/features/editor/Editor.tsx:901 |
| `コメントはありません` | apps/web/src/features/editor/Editor.tsx:905 |
| `コメント` | apps/web/src/features/editor/Editor.tsx:931 |
| `版` | apps/web/src/features/editor/Editor.tsx:932,978,1484 |
| `情報` | apps/web/src/features/editor/Editor.tsx:933,979,1492 |
| `コメント（${openCount}）` | apps/web/src/features/editor/Editor.tsx:977,1476 |
| `コメントの入力位置` | apps/web/src/features/editor/Editor.tsx:994,996,1316,1317 |
| `制作物一覧へ戻る` | apps/web/src/features/editor/Editor.tsx:1020 |
| `校正中・校正期日 ${…}（${…}）` | apps/web/src/features/editor/Editor.tsx:1036 |
| `次版作成中（${…}）` | apps/web/src/features/editor/Editor.tsx:1038 |
| `・校了版` | apps/web/src/features/editor/Editor.tsx:1040 |
| `校正完了` | apps/web/src/features/editor/Editor.tsx:1076 |
| `添付` | apps/web/src/features/editor/Editor.tsx:1085,1446 |
| `コメントの新しい位置を紙面で選択してください` | apps/web/src/features/editor/Editor.tsx:1114 |
| `キャンセル` | apps/web/src/features/editor/Editor.tsx:1120 |
| `旧版` | apps/web/src/features/editor/Editor.tsx:1135,1585 |
| `新版` | apps/web/src/features/editor/Editor.tsx:1136,1586 |
| `コメントできます` | apps/web/src/features/editor/Editor.tsx:1153 |
| `ビューアの操作` | apps/web/src/features/editor/Editor.tsx:1170 |
| `ページ送り` | apps/web/src/features/editor/Editor.tsx:1185 |
| `前のページ` | apps/web/src/features/editor/Editor.tsx:1188 |
| `次のページ` | apps/web/src/features/editor/Editor.tsx:1196 |
| `表示倍率 ${…}%（押すと拡大・縮小）` | apps/web/src/features/editor/Editor.tsx:1214 |
| `拡大・縮小` | apps/web/src/features/editor/Editor.tsx:1220 |
| `縮小` | apps/web/src/features/editor/Editor.tsx:1223,1407 |
| `表示倍率 ${…}%（押すと幅に合わせる）` | apps/web/src/features/editor/Editor.tsx:1235 |
| `幅に合わせる` | apps/web/src/features/editor/Editor.tsx:1237,1411 |
| `拡大` | apps/web/src/features/editor/Editor.tsx:1243,1403 |
| `全体へのコメント（C）` | apps/web/src/features/editor/Editor.tsx:1260 |
| `全体コメント` | apps/web/src/features/editor/Editor.tsx:1264 |
| `文字の選択: コピーなど` | apps/web/src/features/editor/Editor.tsx:1285,1286 |
| `文字の選択: コメント` | apps/web/src/features/editor/Editor.tsx:1285,1286 |
| `添付を切り替え` | apps/web/src/features/editor/Editor.tsx:1297,1380 |
| `コメントの表示` | apps/web/src/features/editor/Editor.tsx:1307,1308,1428 |
| `スクロール同期を解除` | apps/web/src/features/editor/Editor.tsx:1329 |
| `スクロールを同期する` | apps/web/src/features/editor/Editor.tsx:1329 |
| `文章の差分を隠す` | apps/web/src/features/editor/Editor.tsx:1343 |
| `文章の差分を表示` | apps/web/src/features/editor/Editor.tsx:1343 |
| `ページの対応を確認・修正` | apps/web/src/features/editor/Editor.tsx:1354 |
| `左右に並べる` | apps/web/src/features/editor/Editor.tsx:1363 |
| `重ねて比較` | apps/web/src/features/editor/Editor.tsx:1363 |
| `サイドパネルの操作` | apps/web/src/features/editor/Editor.tsx:1394,1473 |
| `別の制作物「${otherWork}」の版と比較しています` | apps/web/src/features/editor/Editor.tsx:1606 |
| `ページの対応を解析中…` | apps/web/src/features/editor/Editor.tsx:1608 |
| `ページの対応を解析できませんでした（同じページ番号で並べています）` | apps/web/src/features/editor/Editor.tsx:1610 |
| `ページの対応（前の版 ${cmp.pdf.leftCount}・この版 ${cmp.pdf.rightCount}）` | apps/web/src/features/editor/Editor.tsx:1620 |
| `追加 ${inserted}` | apps/web/src/features/editor/Editor.tsx:1621 |
| `削除 ${deleted}` | apps/web/src/features/editor/Editor.tsx:1622 |
| `移動 ${moved}` | apps/web/src/features/editor/Editor.tsx:1623 |
| `要確認 ${low}` | apps/web/src/features/editor/Editor.tsx:1624 |
| `手動の対応あり` | apps/web/src/features/editor/Editor.tsx:1625 |
| `文章の差分: 追加 ${s.inserted}・削除 ${s.deleted}・変更 ${s.changed}${…}` | apps/web/src/features/editor/Editor.tsx:1634 |
| `・移動 ${s.moved}` | apps/web/src/features/editor/Editor.tsx:1634 |
| `この組み合わせは左右に並べて表示します（自動の対応・差分はありません）` | apps/web/src/features/editor/Editor.tsx:1637 |
| `制作物一覧へ戻る` | apps/web/src/features/editor/EditorPending.tsx:37 |
| `制作物を読み込んでいます` | apps/web/src/features/editor/EditorPending.tsx:53 |
| `サイドパネルの操作` | apps/web/src/features/editor/EditorPending.tsx:60 |
| `コメント` | apps/web/src/features/editor/EditorPending.tsx:66 |
| `版` | apps/web/src/features/editor/EditorPending.tsx:68 |
| `情報` | apps/web/src/features/editor/EditorPending.tsx:69 |
| `校了を宣言しました（${done.declared}/${done.quorum} 人）` | apps/web/src/features/editor/InfoTab.tsx:121 |
| `（不明な担当）` | apps/web/src/features/editor/InfoTab.tsx:159 |
| `（不明なユーザー）` | apps/web/src/features/editor/InfoTab.tsx:161,510,617,714 |
| `基本` | apps/web/src/features/editor/InfoTab.tsx:168 |
| `制作物名` | apps/web/src/features/editor/InfoTab.tsx:170 |
| `目的・用途` | apps/web/src/features/editor/InfoTab.tsx:171 |
| `大ジャンル` | apps/web/src/features/editor/InfoTab.tsx:172 |
| `ジャンル` | apps/web/src/features/editor/InfoTab.tsx:173 |
| `区分 / 媒体` | apps/web/src/features/editor/InfoTab.tsx:174 |
| `タグ` | apps/web/src/features/editor/InfoTab.tsx:175 |
| `制作物 ID` | apps/web/src/features/editor/InfoTab.tsx:177 |
| `なし` | apps/web/src/features/editor/InfoTab.tsx:177,211,271 |
| `担当と人` | apps/web/src/features/editor/InfoTab.tsx:181 |
| `担当` | apps/web/src/features/editor/InfoTab.tsx:183 |
| `制作担当` | apps/web/src/features/editor/InfoTab.tsx:184 |
| `関係担当` | apps/web/src/features/editor/InfoTab.tsx:185 |
| `制作者` | apps/web/src/features/editor/InfoTab.tsx:186 |
| `校了者` | apps/web/src/features/editor/InfoTab.tsx:187 |
| `統括` | apps/web/src/features/editor/InfoTab.tsx:188 |
| `関係者` | apps/web/src/features/editor/InfoTab.tsx:189 |
| `日程と入稿` | apps/web/src/features/editor/InfoTab.tsx:193 |
| `仕上がり日` | apps/web/src/features/editor/InfoTab.tsx:195 |
| `校了目標日` | apps/web/src/features/editor/InfoTab.tsx:196 |
| `入稿日・投稿日・印刷日` | apps/web/src/features/editor/InfoTab.tsx:198 |
| `入稿の有無` | apps/web/src/features/editor/InfoTab.tsx:206 |
| `あり` | apps/web/src/features/editor/InfoTab.tsx:210,271 |
| `印刷する部数/枚数/個数` | apps/web/src/features/editor/InfoTab.tsx:214 |
| `サイズ・尺` | apps/web/src/features/editor/InfoTab.tsx:217 |
| `制作日数` | apps/web/src/features/editor/InfoTab.tsx:218 |
| `${w.productionDays} 日` | apps/web/src/features/editor/InfoTab.tsx:218 |
| `アカウント` | apps/web/src/features/editor/InfoTab.tsx:226 |
| `未設定` | apps/web/src/features/editor/InfoTab.tsx:229 |
| `現在の版の申告` | apps/web/src/features/editor/InfoTab.tsx:262,263 |
| `${revision.revision.label} の提出前の確認: ${…} / ${…} 項目を確認済み` | apps/web/src/features/editor/InfoTab.tsx:278 |
| `この版へのリアクション` | apps/web/src/features/editor/InfoTab.tsx:288,290 |
| `校了を宣言` | apps/web/src/features/editor/InfoTab.tsx:309,554 |
| `宣言済み` | apps/web/src/features/editor/InfoTab.tsx:314,712 |
| `校了 ${approval.declaredCount}/${approval.quorum} 人` | apps/web/src/features/editor/InfoTab.tsx:319 |
| `理由付きで再開` | apps/web/src/features/editor/InfoTab.tsx:324 |
| `校正者` | apps/web/src/features/editor/InfoTab.tsx:331,333 |
| `校正完了 ${reviewersDone} / ${reviewers.length}` | apps/web/src/features/editor/InfoTab.tsx:338 |
| `専門確認` | apps/web/src/features/editor/InfoTab.tsx:369 |
| `専門確認${…}` | apps/web/src/features/editor/InfoTab.tsx:371 |
| `未完了 ${pendingChecks}` | apps/web/src/features/editor/InfoTab.tsx:374 |
| `すべて完了` | apps/web/src/features/editor/InfoTab.tsx:374 |
| `追加` | apps/web/src/features/editor/InfoTab.tsx:383,482 |
| `担当未指定` | apps/web/src/features/editor/InfoTab.tsx:400 |
| `免除` | apps/web/src/features/editor/InfoTab.tsx:402 |
| `確認` | apps/web/src/features/editor/InfoTab.tsx:402 |
| `確認を完了` | apps/web/src/features/editor/InfoTab.tsx:414 |
| `免除する` | apps/web/src/features/editor/InfoTab.tsx:422 |
| `免除の理由` | apps/web/src/features/editor/InfoTab.tsx:431 |
| `監査の記録に残ります` | apps/web/src/features/editor/InfoTab.tsx:431 |
| `キャンセル` | apps/web/src/features/editor/InfoTab.tsx:440,475,629,659,684 |
| `免除を記録` | apps/web/src/features/editor/InfoTab.tsx:447 |
| `確認の種別` | apps/web/src/features/editor/InfoTab.tsx:454 |
| `担当者（任意）` | apps/web/src/features/editor/InfoTab.tsx:467 |
| `独立確認` | apps/web/src/features/editor/InfoTab.tsx:491,493 |
| `確認済み` | apps/web/src/features/editor/InfoTab.tsx:495 |
| `未確認` | apps/web/src/features/editor/InfoTab.tsx:495 |
| `独立確認をする` | apps/web/src/features/editor/InfoTab.tsx:501,643 |
| `制作者が校了するには、ほかの人の確認が必要です` | apps/web/src/features/editor/InfoTab.tsx:506 |
| `役割が変わったため、この確認は無効です` | apps/web/src/features/editor/InfoTab.tsx:516 |
| `校了履歴` | apps/web/src/features/editor/InfoTab.tsx:522,523 |
| `例外理由: ${a.exceptionReason}` | apps/web/src/features/editor/InfoTab.tsx:534 |
| `理由: ${a.reason}` | apps/web/src/features/editor/InfoTab.tsx:536 |
| `メッセージ: ${a.note}` | apps/web/src/features/editor/InfoTab.tsx:537 |
| `権限` | apps/web/src/features/editor/InfoTab.tsx:545,546 |
| `閉じる` | apps/web/src/features/editor/InfoTab.tsx:553,642,671 |
| `対象版:` | apps/web/src/features/editor/InfoTab.tsx:557 |
| `。宣言者:` | apps/web/src/features/editor/InfoTab.tsx:557 |
| `（通常版がありません）` | apps/web/src/features/editor/InfoTab.tsx:557,646 |
| `校了者 ${…} 人中 ${approval.quorum} 人で校了・宣言済み ${approval.declaredCount} 人${…}` | apps/web/src/features/editor/InfoTab.tsx:562 |
| `・この宣言で校了` | apps/web/src/features/editor/InfoTab.tsx:563 |
| `専門確認が残っています: ${…}` | apps/web/src/features/editor/InfoTab.tsx:568 |
| `未対応の指摘 ${blocking} 件` | apps/web/src/features/editor/InfoTab.tsx:573 |
| `自動判定で指摘から除外 ${…} 件` | apps/web/src/features/editor/InfoTab.tsx:579 |
| `未確認の自動校正 ${candidate.openBotCount} 件（校了の記録に残ります）` | apps/web/src/features/editor/InfoTab.tsx:585 |
| `自動校正についてのメモ（任意）` | apps/web/src/features/editor/InfoTab.tsx:587 |
| `例外校了の理由` | apps/web/src/features/editor/InfoTab.tsx:593 |
| `未対応のコメントや専門確認を残して校了するときだけ書きます` | apps/web/src/features/editor/InfoTab.tsx:594 |
| `メッセージ（任意）` | apps/web/src/features/editor/InfoTab.tsx:602 |
| `校了履歴と通知に表示します。例外校了の理由にはなりません。${SHORT_NOTE_MAX} 文字まで` | apps/web/src/features/editor/InfoTab.tsx:603 |
| `独立確認済み` | apps/web/src/features/editor/InfoTab.tsx:616 |
| `ほかの人の確認が済むまで校了できません` | apps/web/src/features/editor/InfoTab.tsx:622 |
| `校了を確定する` | apps/web/src/features/editor/InfoTab.tsx:636 |
| `校了を宣言する` | apps/web/src/features/editor/InfoTab.tsx:636 |
| `の内容を確認したことを記録します` | apps/web/src/features/editor/InfoTab.tsx:647 |
| `確認のメモ（任意）` | apps/web/src/features/editor/InfoTab.tsx:649 |
| `確認した範囲など。500 文字まで` | apps/web/src/features/editor/InfoTab.tsx:649 |
| `確認したことを記録` | apps/web/src/features/editor/InfoTab.tsx:666 |
| `校了を解除して再開` | apps/web/src/features/editor/InfoTab.tsx:672 |
| `再開理由` | apps/web/src/features/editor/InfoTab.tsx:674 |
| `再開する` | apps/web/src/features/editor/InfoTab.tsx:691 |
| `未宣言` | apps/web/src/features/editor/InfoTab.tsx:712 |
| `${…} 人中 ${approval.quorum} 人で校了（${approval.declaredCount} 人が宣言済み）` | apps/web/src/features/editor/InfoTab.tsx:719 |
| `閉じる` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:60 |
| `校正を完了しますか？` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:64 |
| `あとで` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:71 |
| `完了する` | apps/web/src/features/editor/LeaveReviewPrompt.tsx:78 |
| `サイドパネル` | apps/web/src/features/editor/PaneHandle.tsx:29 |
| `${label}を開く` | apps/web/src/features/editor/PaneHandle.tsx:58 |
| `${label}の幅を変更（Enter で折りたたむ）` | apps/web/src/features/editor/PaneHandle.tsx:58 |
| `この版のファイル` | apps/web/src/features/editor/RevisionFiles.tsx:43,44,45 |
| `・プレビューに表示中` | apps/web/src/features/editor/RevisionFiles.tsx:54 |
| `・ダウンロードして開く` | apps/web/src/features/editor/RevisionFiles.tsx:56 |
| `${a.fileName} を開く` | apps/web/src/features/editor/RevisionFiles.tsx:66 |
| `開く` | apps/web/src/features/editor/RevisionFiles.tsx:67 |
| `${a.fileName} をダウンロード` | apps/web/src/features/editor/RevisionFiles.tsx:74 |
| `ダウンロード` | apps/web/src/features/editor/RevisionFiles.tsx:75 |
| `投稿のプレビュー` | apps/web/src/features/editor/useEditorData.ts:119 |
| `外部:` | apps/web/src/features/editor/useEditorData.ts:122 |
| `横に一覧` | apps/web/src/features/editor/useEditorLayout.ts:10 |
| `ピンの高さに並べる` | apps/web/src/features/editor/useEditorLayout.ts:11 |
| `ピンだけ` | apps/web/src/features/editor/useEditorLayout.ts:12 |
| `新しい版を提出` | apps/web/src/features/editor/VersionsTab.tsx:57,63 |
| `まだ版がありません` | apps/web/src/features/editor/VersionsTab.tsx:77 |
| `校了版` | apps/web/src/features/editor/VersionsTab.tsx:92 |
| `表示中` | apps/web/src/features/editor/VersionsTab.tsx:98 |
| `開く` | apps/web/src/features/editor/VersionsTab.tsx:101 |
| `校正中・校正期日 ${…}` | apps/web/src/features/editor/VersionsTab.tsx:109 |
| `次版作成中` | apps/web/src/features/editor/VersionsTab.tsx:114 |
| `（代理提出）` | apps/web/src/features/editor/VersionsTab.tsx:118 |
| `・未対応 ${r.unresolvedCount}` | apps/web/src/features/editor/VersionsTab.tsx:119 |
| `・専門確認 ${r.pendingChecks.length}` | apps/web/src/features/editor/VersionsTab.tsx:120 |
| `代理提出の理由: ${r.proxyReason}` | apps/web/src/features/editor/VersionsTab.tsx:123 |
| `見てほしい観点: ${r.focusNotes}` | apps/web/src/features/editor/VersionsTab.tsx:127 |
| `この版を無効化` | apps/web/src/features/editor/VersionsTab.tsx:136 |
| `閉じる` | apps/web/src/features/editor/VersionsTab.tsx:140 |
| `誤提出した版を無効化` | apps/web/src/features/editor/VersionsTab.tsx:141 |
| `${current?.label}の受付を終了して「無効」にします。添付とコメントは履歴に残り、版番号は欠番になります。` | apps/web/src/features/editor/VersionsTab.tsx:145 |
| `理由` | apps/web/src/features/editor/VersionsTab.tsx:147 |
| `例: 別の制作物のファイルを提出した` | apps/web/src/features/editor/VersionsTab.tsx:152 |
| `キャンセル` | apps/web/src/features/editor/VersionsTab.tsx:158 |
| `無効化する` | apps/web/src/features/editor/VersionsTab.tsx:165 |
| `この形式は比較できません` | apps/web/src/features/editor/viewers.tsx:207 |
| `この形式はブラウザ内でプレビューできません${…}` | apps/web/src/features/editor/viewers.tsx:213 |
| `ダウンロード` | apps/web/src/features/editor/viewers.tsx:216 |
| `文章を読み込んでいます` | apps/web/src/features/editor/viewers.tsx:234 |
| `${…}の外部リンク「${url}」` | apps/web/src/features/editor/viewers.tsx:371 |
| `この版` | apps/web/src/features/editor/viewers.tsx:371,521,595 |
| `比較する版の文章を読み込んでいます` | apps/web/src/features/editor/viewers.tsx:479 |
| `${…}の添付「${artifact.fileName}」` | apps/web/src/features/editor/viewers.tsx:521,565,595,611 |
| `（${…} 取得）` | apps/web/src/features/editor/viewers.tsx:547 |
| `Figma で開く` | apps/web/src/features/editor/viewers.tsx:553 |
| `比較する版` | apps/web/src/features/editor/viewers.tsx:565,611 |

## features/home

63 件（58 行）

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
| `未対応のコメント` | apps/web/src/features/home/DashboardOverview.tsx:68 |
| `コメントの解決 ${overview.threads.done} / ${comments}` | apps/web/src/features/home/DashboardOverview.tsx:73 |
| `解決 ${overview.threads.done} / ${comments}` | apps/web/src/features/home/DashboardOverview.tsx:74 |
| `件` | apps/web/src/features/home/DashboardOverview.tsx:99 |
| `${…} 時点` | apps/web/src/features/home/DashboardOverview.tsx:163 |
| `制作物の状況` | apps/web/src/features/home/DashboardOverview.tsx:171,201 |
| `滞っている制作物` | apps/web/src/features/home/DashboardOverview.tsx:237 |
| `閉じる` | apps/web/src/features/home/DashboardOverview.tsx:280 |
| `すべて表示（${all.length} 件）` | apps/web/src/features/home/DashboardOverview.tsx:280 |
| `状態の内訳` | apps/web/src/features/home/DashboardOverview.tsx:305 |
| `全 ${total} 件` | apps/web/src/features/home/DashboardOverview.tsx:308 |
| `状態の内訳: ${summary}` | apps/web/src/features/home/DashboardOverview.tsx:310 |
| `校正の進み` | apps/web/src/features/home/DashboardOverview.tsx:346 |
| `校正の完了` | apps/web/src/features/home/DashboardOverview.tsx:351 |
| `未完了の専門確認` | apps/web/src/features/home/DashboardOverview.tsx:359 |
| `局別` | apps/web/src/features/home/DashboardOverview.tsx:406 |
| `局別の制作物` | apps/web/src/features/home/DashboardOverview.tsx:408 |
| `局` | apps/web/src/features/home/DashboardOverview.tsx:411 |
| `制作物` | apps/web/src/features/home/DashboardOverview.tsx:412 |
| `校正中` | apps/web/src/features/home/DashboardOverview.tsx:413 |
| `未対応` | apps/web/src/features/home/DashboardOverview.tsx:414 |
| `校了` | apps/web/src/features/home/DashboardOverview.tsx:415 |
| `未設定` | apps/web/src/features/home/DashboardOverview.tsx:422 |
| `制作物の状況を読み込んでいます` | apps/web/src/features/home/HomeViews.tsx:22 |
| `進行中の制作物はありません` | apps/web/src/features/home/HomeViews.tsx:26 |
| `確認するものを読み込んでいます` | apps/web/src/features/home/HomeViews.tsx:75 |
| `確認するものはありません` | apps/web/src/features/home/HomeViews.tsx:87 |
| `校了 ${e.item.progress.done}/${e.item.progress.total} 人が宣言済み` | apps/web/src/features/home/HomeViews.tsx:99 |
| `校正期日` | apps/web/src/features/home/HomeViews.tsx:102 |
| `校了する` | apps/web/src/features/home/HomeViews.tsx:113,114 |
| `確認する` | apps/web/src/features/home/HomeViews.tsx:118,119 |
| `ピン留めしました。新しい版の通知が届き、校正の一覧に出ます` | apps/web/src/features/home/PinButton.tsx:22 |
| `ピン留めを外しました` | apps/web/src/features/home/PinButton.tsx:22 |
| `ピン留めを外す` | apps/web/src/features/home/PinButton.tsx:25 |
| `ピン留め（版の通知と校正の一覧）` | apps/web/src/features/home/PinButton.tsx:25 |
| `${t.acceptingLabel}が校正中` | apps/web/src/features/home/SubmitPicker.tsx:59 |
| `最新 ${t.latestLabel}` | apps/web/src/features/home/SubmitPicker.tsx:61 |
| `まだ版がありません` | apps/web/src/features/home/SubmitPicker.tsx:62 |
| `納期 ${…}` | apps/web/src/features/home/SubmitPicker.tsx:66 |
| `提出できる制作物はまだありません` | apps/web/src/features/home/SubmitPicker.tsx:118 |
| `版を提出する制作物` | apps/web/src/features/home/SubmitPicker.tsx:138 |
| `閉じる` | apps/web/src/features/home/SubmitPicker.tsx:155 |
| `キャンセル` | apps/web/src/features/home/SubmitPicker.tsx:182 |
| `個人` | apps/web/src/features/home/ViewSwitcher.tsx:10 |
| `共同` | apps/web/src/features/home/ViewSwitcher.tsx:11 |
| `確認` | apps/web/src/features/home/ViewSwitcher.tsx:12 |
| `ホームの見え方` | apps/web/src/features/home/ViewSwitcher.tsx:45 |

## features/notation

242 件（232 行）

| 文字列 | 場所 |
| --- | --- |
| `AI に校正の候補を出してもらう` | apps/web/src/features/notation/AiAssist.tsx:59 |
| `AI が確認しています` | apps/web/src/features/notation/AiAssist.tsx:63,64 |
| `候補はありません` | apps/web/src/features/notation/AiAssist.tsx:72 |
| `AI の候補 ${result.candidates.length} 件` | apps/web/src/features/notation/AiAssist.tsx:75 |
| `AI の候補` | apps/web/src/features/notation/AiAssist.tsx:77 |
| `「${f.suggestion}」に修正` | apps/web/src/features/notation/AiAssist.tsx:83 |
| `修正` | apps/web/src/features/notation/AiAssist.tsx:84 |
| `この候補を閉じる` | apps/web/src/features/notation/AiAssist.tsx:96 |
| `閉じる` | apps/web/src/features/notation/AiAssist.tsx:111 |
| `外部の AI に送ります` | apps/web/src/features/notation/AiAssist.tsx:112 |
| `この文章（${chars} 文字）を ${status.provider} に送ります。候補は保存しません` | apps/web/src/features/notation/AiAssist.tsx:115 |
| `送信は記録されます` | apps/web/src/features/notation/AiAssist.tsx:117 |
| `キャンセル` | apps/web/src/features/notation/AiAssist.tsx:121 |
| `送信する` | apps/web/src/features/notation/AiAssist.tsx:124 |
| `保存した原稿をバックグラウンドで校正する` | apps/web/src/features/notation/AiBackground.tsx:37 |
| `保存した原稿を AI に送ります。候補は1時間、自分にだけ表示されます` | apps/web/src/features/notation/AiBackground.tsx:39 |
| `候補の一時保存に同意する` | apps/web/src/features/notation/AiBackground.tsx:43 |
| `保存した原稿を送信` | apps/web/src/features/notation/AiBackground.tsx:50 |
| `AI が確認しています` | apps/web/src/features/notation/AiBackground.tsx:54 |
| `キャンセル` | apps/web/src/features/notation/AiBackground.tsx:56 |
| `候補の保存期間が終了しました。` | apps/web/src/features/notation/AiBackground.tsx:61 |
| `${result.provider} の候補（要確認）` | apps/web/src/features/notation/AiBackground.tsx:63 |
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
| `5 MB までのファイルを選択してください` | apps/web/src/features/notation/ImportDialog.tsx:73 |
| `取り込み: ${fileName}` | apps/web/src/features/notation/ImportDialog.tsx:104 |
| `追加 ${created}・更新 ${updated}・既存のため除外 ${skipped}${…}` | apps/web/src/features/notation/ImportDialog.tsx:112 |
| `・失敗 ${errors.length}` | apps/web/src/features/notation/ImportDialog.tsx:112 |
| `閉じる` | apps/web/src/features/notation/ImportDialog.tsx:124 |
| `ルールを取り込む` | apps/web/src/features/notation/ImportDialog.tsx:125 |
| `CSV か JSON を選択してください` | apps/web/src/features/notation/ImportDialog.tsx:127 |
| `ファイルを選択` | apps/web/src/features/notation/ImportDialog.tsx:138 |
| `年度の指定が無い行の年度` | apps/web/src/features/notation/ImportDialog.tsx:142 |
| `取り込みの内容` | apps/web/src/features/notation/ImportDialog.tsx:156 |
| `ルール ${preview.rules.length}` | apps/web/src/features/notation/ImportDialog.tsx:157 |
| `既存の ID ${…}` | apps/web/src/features/notation/ImportDialog.tsx:158 |
| `説明行 ${preview.notes.length}` | apps/web/src/features/notation/ImportDialog.tsx:159 |
| `警告 ${preview.warnings.length}` | apps/web/src/features/notation/ImportDialog.tsx:160,192 |
| `重複 ${…}` | apps/web/src/features/notation/ImportDialog.tsx:161 |
| `${…}矛盾 ${preview.conflicts.length}` | apps/web/src/features/notation/ImportDialog.tsx:163 |
| `権限なしで除外 ${blocked.length}（${…}）` | apps/web/src/features/notation/ImportDialog.tsx:169 |
| `矛盾（同じ誤表記に別の統一表記）${preview.conflicts.length}` | apps/web/src/features/notation/ImportDialog.tsx:178 |
| `${w.line} 行目` | apps/web/src/features/notation/ImportDialog.tsx:197 |
| `説明行（カテゴリの運用メモに入れます）${preview.notes.length}` | apps/web/src/features/notation/ImportDialog.tsx:206 |
| `${n.categoryCode}・${n.line} 行目` | apps/web/src/features/notation/ImportDialog.tsx:213 |
| `取り込むルール ${preview.rules.length}` | apps/web/src/features/notation/ImportDialog.tsx:221 |
| `取り込むルール` | apps/web/src/features/notation/ImportDialog.tsx:223 |
| `権限なし` | apps/web/src/features/notation/ImportDialog.tsx:228 |
| `上書き` | apps/web/src/features/notation/ImportDialog.tsx:231 |
| `既存のため除外` | apps/web/src/features/notation/ImportDialog.tsx:232 |
| `追加` | apps/web/src/features/notation/ImportDialog.tsx:233 |
| `全年度` | apps/web/src/features/notation/ImportDialog.tsx:246 |
| `同じ ID のルールがあれば上書きする（改訂として履歴に残ります）` | apps/web/src/features/notation/ImportDialog.tsx:260 |
| `キャンセル` | apps/web/src/features/notation/ImportDialog.tsx:267 |
| `取り込む` | apps/web/src/features/notation/ImportDialog.tsx:274 |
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
| `提案しました。担当者が承認すると反映されます` | apps/web/src/features/notation/ProposeDialog.tsx:63 |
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
| `提案しました。カテゴリ管理者が承認すると反映されます` | apps/web/src/features/notation/RuleEditor.tsx:162 |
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
| `検索文を AI に送ることに同意する` | apps/web/src/features/notation/SemanticRuleSearch.tsx:26 |
| `検索` | apps/web/src/features/notation/SemanticRuleSearch.tsx:33 |
| `${rule.title}（改訂 ${rule.revision}）: ${…} — ${rule.description}` | apps/web/src/features/notation/SemanticRuleSearch.tsx:39 |

## features/notifications

123 件（107 行）

| 文字列 | 場所 |
| --- | --- |
| `DM で届きます（${a}）` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:28 |
| `${a} を Slack で確認しています` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:29 |
| `${a} の人が Slack に見つかりません（Slack のプロフィールのメールと同じにしてください）` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:31 |
| `Slack の DM を送れません` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:33 |
| `送れるメールアドレスが無いため使えません` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:34 |
| `ワークスペースを選択してください` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:35 |
| `Nogiku のメールアドレス` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:53 |
| `Nogiku のメールアドレスがありません` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:56 |
| `管理者がワークスペースを登録すると使えます` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:65 |
| `${…} で Slack のメンバーを探して DM で送ります` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:69 |
| `Nogiku のメールアドレス（${…}）で Slack のメンバーを探して DM で送ります` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:72 |
| `Slack のメールアドレス` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:107 |
| `Nogiku のアドレス${…}と Slack のプロフィールのメールが違うときだけ` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:108 |
| `通知の届け先` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:153 |
| `ワークスペース` | apps/web/src/features/notifications/NotificationChannelsSetting.tsx:172 |
| `新しい版` | apps/web/src/features/notifications/notificationKinds.ts:24 |
| `校正の割り当て` | apps/web/src/features/notifications/notificationKinds.ts:25 |
| `コメント` | apps/web/src/features/notifications/notificationKinds.ts:26 |
| `コメントの採否` | apps/web/src/features/notifications/notificationKinds.ts:27 |
| `コメントの担当` | apps/web/src/features/notifications/notificationKinds.ts:28 |
| `専門確認の依頼` | apps/web/src/features/notifications/notificationKinds.ts:29 |
| `専門確認の完了` | apps/web/src/features/notifications/notificationKinds.ts:30 |
| `期限` | apps/web/src/features/notifications/notificationKinds.ts:31 |
| `校了` | apps/web/src/features/notifications/notificationKinds.ts:32 |
| `再開` | apps/web/src/features/notifications/notificationKinds.ts:33 |
| `版の無効化` | apps/web/src/features/notifications/notificationKinds.ts:34 |
| `自動校正` | apps/web/src/features/notifications/notificationKinds.ts:35 |
| `表記ルールの提案` | apps/web/src/features/notifications/notificationKinds.ts:36 |
| `表記ルールの採否` | apps/web/src/features/notifications/notificationKinds.ts:37 |
| `メンション` | apps/web/src/features/notifications/notificationKinds.ts:38 |
| `FB のメンション` | apps/web/src/features/notifications/notificationKinds.ts:40 |
| `テスト通知` | apps/web/src/features/notifications/notificationKinds.ts:41 |
| `メンション` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:15 |
| `返信・コメント` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:16 |
| `コメントの採否` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:17 |
| `割り当て・確認依頼` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:18 |
| `期限・リマインド` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:19 |
| `表記ルールの提案` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:20 |
| `その他` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:21 |
| `通知の内容` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:45 |
| `通知に内容を表示` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:49 |
| `通知の種類` | apps/web/src/features/notifications/NotificationPrefsSetting.tsx:60 |
| `通知がオフです。端末の設定で許可してください` | apps/web/src/features/notifications/NotificationPrompt.tsx:58 |
| `通知をオンにしますか？` | apps/web/src/features/notifications/NotificationPrompt.tsx:81 |
| `コメントと校正期日をこの端末に通知します` | apps/web/src/features/notifications/NotificationPrompt.tsx:84 |
| `あとで「通知の設定」から変更できます` | apps/web/src/features/notifications/NotificationPrompt.tsx:85 |
| `あとで` | apps/web/src/features/notifications/NotificationPrompt.tsx:89 |
| `オンにする` | apps/web/src/features/notifications/NotificationPrompt.tsx:92 |
| `既読にする` | apps/web/src/features/notifications/notificationRowMenu.tsx:26 |
| `未読にする` | apps/web/src/features/notifications/notificationRowMenu.tsx:35 |
| `${n.title} の操作` | apps/web/src/features/notifications/notificationRowMenu.tsx:70 |
| `操作` | apps/web/src/features/notifications/notificationRowMenu.tsx:71 |
| `通知` | apps/web/src/features/notifications/notificationRowMenu.tsx:155 |
| `すべて` | apps/web/src/features/notifications/NotificationsBell.tsx:38 |
| `未読` | apps/web/src/features/notifications/NotificationsBell.tsx:39,277,451 |
| `通知のフィルター` | apps/web/src/features/notifications/NotificationsBell.tsx:54 |
| `・${count} 件` | apps/web/src/features/notifications/NotificationsBell.tsx:110 |
| `未読 ${unread} 件` | apps/web/src/features/notifications/NotificationsBell.tsx:120 |
| `通知（未読 ${unread} 件）` | apps/web/src/features/notifications/NotificationsBell.tsx:147 |
| `通知` | apps/web/src/features/notifications/NotificationsBell.tsx:147,317,399,404,436 |
| `未読にする` | apps/web/src/features/notifications/NotificationsBell.tsx:228 |
| `既読にする` | apps/web/src/features/notifications/NotificationsBell.tsx:228 |
| `${title} を${label}` | apps/web/src/features/notifications/NotificationsBell.tsx:235 |
| `すべて既読にする` | apps/web/src/features/notifications/NotificationsBell.tsx:324,424 |
| `すべての通知` | apps/web/src/features/notifications/NotificationsBell.tsx:337 |
| `未読の通知はありません` | apps/web/src/features/notifications/NotificationsBell.tsx:341,433 |
| `通知はありません` | apps/web/src/features/notifications/NotificationsBell.tsx:341,433 |
| `すべての通知を開く` | apps/web/src/features/notifications/NotificationsBell.tsx:407 |
| `テスト通知を送信しました。オンにした経路に届きます（Slack・メールは少し遅れることがあります）` | apps/web/src/features/notifications/NotificationSettingsDialog.tsx:42 |
| `テスト通知を送信しました。オンにした経路に届きます（メールは少し遅れることがあります）` | apps/web/src/features/notifications/NotificationSettingsDialog.tsx:43 |
| `テスト通知を送る` | apps/web/src/features/notifications/NotificationSettingsDialog.tsx:48 |
| `閉じる` | apps/web/src/features/notifications/NotificationSettingsDialog.tsx:74,86 |
| `通知の設定` | apps/web/src/features/notifications/NotificationSettingsDialog.tsx:77 |
| `すべて` | apps/web/src/features/notifications/NotificationsPage.tsx:44,148 |
| `通知` | apps/web/src/features/notifications/NotificationsPage.tsx:126,181,183 |
| `すべて既読にする` | apps/web/src/features/notifications/NotificationsPage.tsx:135 |
| `通知のフィルター` | apps/web/src/features/notifications/NotificationsPage.tsx:141 |
| `未読` | apps/web/src/features/notifications/NotificationsPage.tsx:149,181,195 |
| `制作物` | apps/web/src/features/notifications/NotificationsPage.tsx:153 |
| `種類` | apps/web/src/features/notifications/NotificationsPage.tsx:162 |
| `通知を読み込んでいます` | apps/web/src/features/notifications/NotificationsPage.tsx:172 |
| `未読の通知はありません` | apps/web/src/features/notifications/NotificationsPage.tsx:176 |
| `通知はありません` | apps/web/src/features/notifications/NotificationsPage.tsx:176 |
| `通知が許可されませんでした` | apps/web/src/features/notifications/PushSetting.tsx:20 |
| `iPhone・iPad は「ホーム画面に追加」したアプリで受け取れます` | apps/web/src/features/notifications/PushSetting.tsx:29 |
| `端末の設定で通知がオフになっています` | apps/web/src/features/notifications/PushSetting.tsx:31 |
| `デモ: この端末の中で起きた通知をバナーとアイコンの数字で表示します` | apps/web/src/features/notifications/PushSetting.tsx:33 |
| `アプリを閉じていても届きます` | apps/web/src/features/notifications/PushSetting.tsx:34 |
| `この端末にも通知を送る` | apps/web/src/features/notifications/PushSetting.tsx:44 |
| `「${created.name}」を登録しました` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:29 |
| `「${removing.name}」を削除しました` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:35 |
| `Slack（DM）の通知を送るワークスペースです。各自が「通知の設定」で、この中から選びます。` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:45 |
| `ワークスペースを読み込んでいます` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:48 |
| `まだ登録がありません。team_id は、ブラウザ版 Slack の URL （https://app.slack.com/client/Txxxx/…）の Txxxx です` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:51 |
| `Slack のワークスペース` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:55 |
| `「${w.name}」を削除` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:65 |
| `削除` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:66,125 |
| `ワークスペースの名前` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:77 |
| `五月祭` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:81 |
| `T で始まる英数字` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:87 |
| `登録` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:106 |
| `閉じる` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:110 |
| `「${removing?.name}」を削除しますか？` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:111 |
| `このワークスペースを選んでいた人には、Slack の通知を送らなくなります。` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:113 |
| `キャンセル` | apps/web/src/features/notifications/SlackWorkspacesAdmin.tsx:118 |
| `通知をオンにしました` | apps/web/src/features/notifications/useDevicePush.ts:21 |
| `新しい通知は、このようにバナーで届きます。未読の数はアプリのアイコンにも出ます` | apps/web/src/features/notifications/useDevicePush.ts:22 |

## features/presence

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `${viewers.length} 人が閲覧中: ${…}` | apps/web/src/features/presence/WorkPresence.tsx:94 |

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
| `プレビュー画像` | apps/web/src/features/processing/ProcessingTools.tsx:108 |
| `閉じる` | apps/web/src/features/processing/ProcessingTools.tsx:110 |
| `プレビュー画像を作成` | apps/web/src/features/processing/ProcessingTools.tsx:111 |
| `処理` | apps/web/src/features/processing/ProcessingTools.tsx:114 |
| `公開ページの URL` | apps/web/src/features/processing/ProcessingTools.tsx:125 |
| `時点（秒）` | apps/web/src/features/processing/ProcessingTools.tsx:131 |
| `元のファイルは変わりません` | apps/web/src/features/processing/ProcessingTools.tsx:141 |
| `作成と保存に同意する` | apps/web/src/features/processing/ProcessingTools.tsx:148 |
| `処理中です` | apps/web/src/features/processing/ProcessingTools.tsx:152 |
| `キャンセル` | apps/web/src/features/processing/ProcessingTools.tsx:154 |
| `プレビューを表示` | apps/web/src/features/processing/ProcessingTools.tsx:161 |
| `生成したプレビュー` | apps/web/src/features/processing/ProcessingTools.tsx:165 |
| `作成` | apps/web/src/features/processing/ProcessingTools.tsx:177 |
| `配信用動画をまだ再生できません。変換完了後に開き直してください。` | apps/web/src/features/processing/ProcessingTools.tsx:214 |

## features/proofread

13 件（13 行）

| 文字列 | 場所 |
| --- | --- |
| `自動校正を準備しています` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:31 |
| `自動校正を待っています（提出者などの端末で検査します）` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:32 |
| `自動校正に失敗したファイルがあります（${failed.length} 件）` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:34 |
| `自動校正: 表記のコメント ${findings} 件` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:35 |
| `再試行` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:41 |
| `再試行の上限（${PROOFREAD_MAX_RETRIES} 回）に達しました` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:44 |
| `自動校正の進み具合` | apps/web/src/features/proofread/AutoProofreadStatus.tsx:53 |
| `${message}（コード: ${code}）` | apps/web/src/features/proofread/failureText.ts:11 |
| `${name} を読み込んでいます` | apps/web/src/features/proofread/useAutoProofread.ts:51 |
| `${name} の文字を取り出しています（${d}/${t} ページ）` | apps/web/src/features/proofread/useAutoProofread.ts:59 |
| `${name} の文字の無いページを画像から読み取っています（${d}/${t}）` | apps/web/src/features/proofread/useAutoProofread.ts:70 |
| `${name} の文字を画像から読み取っています（${…}%）` | apps/web/src/features/proofread/useAutoProofread.ts:78 |
| `${name} を表記ルールで照合しています` | apps/web/src/features/proofread/useAutoProofread.ts:82 |

## features/review

155 件（125 行）

| 文字列 | 場所 |
| --- | --- |
| `ファイルを添付` | apps/web/src/features/review/AttachFileButton.tsx:26,33 |
| `閉じる` | apps/web/src/features/review/CommentAttachments.tsx:178 |
| `${shown.name} をダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:195 |
| `ダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:195 |
| `${f.name} をダウンロード` | apps/web/src/features/review/CommentAttachments.tsx:249,295 |
| `コメント` | apps/web/src/features/review/ComposePopover.tsx:69 |
| `改善案には理由も添えて` | apps/web/src/features/review/ComposePopover.tsx:201 |
| `投稿` | apps/web/src/features/review/ComposePopover.tsx:218 |
| `制作者` | apps/web/src/features/review/CreatorNoteCard.tsx:34 |
| `制作者からのコメント ${name}` | apps/web/src/features/review/CreatorNoteCard.tsx:39 |
| `${note.label}を提出・${…}` | apps/web/src/features/review/CreatorNoteCard.tsx:52 |
| `制作者からのコメント` | apps/web/src/features/review/CreatorNoteCard.tsx:56 |
| `先頭に留めています` | apps/web/src/features/review/CreatorNoteCard.tsx:58 |
| `見てほしい点` | apps/web/src/features/review/CreatorNoteCard.tsx:70 |
| `${item.name} をやり直す` | apps/web/src/features/review/PendingCommentFiles.tsx:59 |
| `${item.name} を取り除く` | apps/web/src/features/review/PendingCommentFiles.tsx:66 |
| `返信` | apps/web/src/features/review/ReplyComposer.tsx:67,68 |
| `返信を送る` | apps/web/src/features/review/ReplyComposer.tsx:78 |
| `キャンセル` | apps/web/src/features/review/RichCommentEditor.tsx:317 |
| `メンション` | apps/web/src/features/review/RichCommentEditor.tsx:326,332 |
| `書式` | apps/web/src/features/review/RichCommentEditor.tsx:339,349,540 |
| `メンションの候補 ${hits.length} 件。上下で選び Enter で確定` | apps/web/src/features/review/RichCommentEditor.tsx:440 |
| `メンションする人` | apps/web/src/features/review/RichCommentEditor.tsx:442 |
| `グループ・${…} 人` | apps/web/src/features/review/RichCommentEditor.tsx:459 |
| `太字` | apps/web/src/features/review/RichCommentEditor.tsx:480 |
| `斜体` | apps/web/src/features/review/RichCommentEditor.tsx:486 |
| `取り消し線` | apps/web/src/features/review/RichCommentEditor.tsx:492 |
| `リンク` | apps/web/src/features/review/RichCommentEditor.tsx:495 |
| `箇条書き` | apps/web/src/features/review/RichCommentEditor.tsx:499 |
| `番号つきリスト` | apps/web/src/features/review/RichCommentEditor.tsx:505 |
| `引用` | apps/web/src/features/review/RichCommentEditor.tsx:511 |
| `リンクの宛先` | apps/web/src/features/review/RichCommentEditor.tsx:610 |
| `リンクを付ける` | apps/web/src/features/review/RichCommentEditor.tsx:628 |
| `リンクを外す` | apps/web/src/features/review/RichCommentEditor.tsx:637 |
| `閉じる` | apps/web/src/features/review/RichCommentEditor.tsx:646 |
| `入力欄を読み込んでいます` | apps/web/src/features/review/RichCommentField.tsx:75 |
| `ほか ${hidden} 件の返信` | apps/web/src/features/review/ThreadCard.tsx:97 |
| `${t.replyCount}件の返信` | apps/web/src/features/review/ThreadCard.tsx:97 |
| `コメント${…} ${…}` | apps/web/src/features/review/ThreadCard.tsx:102 |
| `コメント ${index} の時刻 ${…} を再生位置にする` | apps/web/src/features/review/ThreadCard.tsx:149 |
| `コメント ${index} の要素を表示（${…} で付けたコメント）` | apps/web/src/features/review/ThreadCard.tsx:151 |
| `コメント ${index} のフレームを表示` | apps/web/src/features/review/ThreadCard.tsx:153 |
| `コメント ${index} の位置を表示` | apps/web/src/features/review/ThreadCard.tsx:154 |
| `解決` | apps/web/src/features/review/ThreadCard.tsx:199 |
| `反映するかどうか` | apps/web/src/features/review/ThreadCard.tsx:204 |
| `反映する` | apps/web/src/features/review/ThreadCard.tsx:212 |
| `反映しない` | apps/web/src/features/review/ThreadCard.tsx:216 |
| `次の版で対応` | apps/web/src/features/review/ThreadCard.tsx:220 |
| `${t.replyCount}件の返信。スレッドを開く${…}` | apps/web/src/features/review/ThreadCard.tsx:273 |
| `（未読）` | apps/web/src/features/review/ThreadCard.tsx:273,274 |
| `スレッドを開く${…}` | apps/web/src/features/review/ThreadCard.tsx:274 |
| `返信` | apps/web/src/features/review/ThreadCard.tsx:284 |
| `・自動判定` | apps/web/src/features/review/ThreadMeta.tsx:44 |
| `位置が外れました（要素が見つかりません）` | apps/web/src/features/review/ThreadMeta.tsx:49 |
| `文字で見つけた位置に出しています` | apps/web/src/features/review/ThreadMeta.tsx:53 |
| `Figma で開く` | apps/web/src/features/review/ThreadMeta.tsx:69 |
| `要確認` | apps/web/src/features/review/ThreadMeta.tsx:72 |
| `画像から読み取り` | apps/web/src/features/review/ThreadMeta.tsx:74 |
| `前版から持ち越し` | apps/web/src/features/review/ThreadMeta.tsx:94 |
| `前版の位置` | apps/web/src/features/review/ThreadMeta.tsx:98 |
| `担当 ${t.assignee.name}` | apps/web/src/features/review/ThreadMeta.tsx:101 |
| `反映しない` | apps/web/src/features/review/ThreadPanel.tsx:36,37,492 |
| `次の版で対応` | apps/web/src/features/review/ThreadPanel.tsx:36,496 |
| `次の版で対応する` | apps/web/src/features/review/ThreadPanel.tsx:37 |
| `指摘に変更` | apps/web/src/features/review/ThreadPanel.tsx:40 |
| `相談に変更` | apps/web/src/features/review/ThreadPanel.tsx:41 |
| `メッセージに変更` | apps/web/src/features/review/ThreadPanel.tsx:42 |
| `担当者を指定` | apps/web/src/features/review/ThreadPanel.tsx:217,658,831 |
| `訂正` | apps/web/src/features/review/ThreadPanel.tsx:224,670,935 |
| `位置を変更` | apps/web/src/features/review/ThreadPanel.tsx:226,676,838 |
| `削除` | apps/web/src/features/review/ThreadPanel.tsx:229,641,682,936,1039 |
| `コメント ${index} の時刻 ${…} を再生位置にする` | apps/web/src/features/review/ThreadPanel.tsx:316 |
| `コメント ${index} の要素を表示（${…} で付けたコメント）` | apps/web/src/features/review/ThreadPanel.tsx:318 |
| `コメント ${index} のフレームを表示` | apps/web/src/features/review/ThreadPanel.tsx:320 |
| `コメント ${index} の位置を表示` | apps/web/src/features/review/ThreadPanel.tsx:321 |
| `コメント${…}のスレッド` | apps/web/src/features/review/ThreadPanel.tsx:337 |
| `コメントの一覧へ戻る` | apps/web/src/features/review/ThreadPanel.tsx:343 |
| `コメント${…}` | apps/web/src/features/review/ThreadPanel.tsx:360 |
| `前のコメント` | apps/web/src/features/review/ThreadPanel.tsx:365 |
| `次のコメント` | apps/web/src/features/review/ThreadPanel.tsx:377 |
| `返信の通知を受け取る` | apps/web/src/features/review/ThreadPanel.tsx:392,393 |
| `その他の操作` | apps/web/src/features/review/ThreadPanel.tsx:404 |
| `位置を確認` | apps/web/src/features/review/ThreadPanel.tsx:457 |
| `解決` | apps/web/src/features/review/ThreadPanel.tsx:475 |
| `反映するかどうか` | apps/web/src/features/review/ThreadPanel.tsx:480 |
| `反映する` | apps/web/src/features/review/ThreadPanel.tsx:488 |
| `${…}理由（${…}）` | apps/web/src/features/review/ThreadPanel.tsx:517 |
| `必須` | apps/web/src/features/review/ThreadPanel.tsx:517 |
| `任意` | apps/web/src/features/review/ThreadPanel.tsx:517 |
| `キャンセル` | apps/web/src/features/review/ThreadPanel.tsx:540,564,633,883,1031 |
| `対応担当者` | apps/web/src/features/review/ThreadPanel.tsx:555 |
| `空にすると担当者を外します` | apps/web/src/features/review/ThreadPanel.tsx:556 |
| `担当者を設定` | apps/web/src/features/review/ThreadPanel.tsx:571 |
| `ここから未読` | apps/web/src/features/review/ThreadPanel.tsx:590 |
| `閉じる` | apps/web/src/features/review/ThreadPanel.tsx:624,1023 |
| `コメントを削除しますか？` | apps/web/src/features/review/ThreadPanel.tsx:625 |
| `本文は見えなくなります。元に戻せません` | apps/web/src/features/review/ThreadPanel.tsx:627,1026 |
| `返信 ${replyCount} 件も一括で削除します` | apps/web/src/features/review/ThreadPanel.tsx:628 |
| `コメントの操作` | apps/web/src/features/review/ThreadPanel.tsx:649 |
| `リアクションを付ける` | apps/web/src/features/review/ThreadPanel.tsx:769 |
| `判断` | apps/web/src/features/review/ThreadPanel.tsx:828 |
| `担当者を解除` | apps/web/src/features/review/ThreadPanel.tsx:832 |
| `次版へ持ち越し` | apps/web/src/features/review/ThreadPanel.tsx:834 |
| `${…}に変更` | apps/web/src/features/review/ThreadPanel.tsx:836 |
| `性質` | apps/web/src/features/review/ThreadPanel.tsx:836 |
| `編集済み` | apps/web/src/features/review/ThreadPanel.tsx:847 |
| `本文の訂正` | apps/web/src/features/review/ThreadPanel.tsx:875,876 |
| `訂正を保存` | apps/web/src/features/review/ThreadPanel.tsx:885 |
| `返信の操作` | apps/web/src/features/review/ThreadPanel.tsx:994,1009 |
| `返信を削除しますか？` | apps/web/src/features/review/ThreadPanel.tsx:1024 |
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
| `緊急` | apps/web/src/features/review/UrgentReviewChip.tsx:8,10 |
| `サインインし直してください` | apps/web/src/features/review/useCommentFileUploads.ts:173 |
| `${rt.file.name} を送れませんでした` | apps/web/src/features/review/useCommentFileUploads.ts:185 |
| `添付は 1 つのコメントに ${COMMENT_FILES_MAX} 件までです` | apps/web/src/features/review/useCommentFileUploads.ts:208 |

## features/social

171 件（155 行）

| 文字列 | 場所 |
| --- | --- |
| `投稿の下書きを読み込んでいます` | apps/web/src/features/social/PostEditor.tsx:97 |
| `${first.message}（ほか ${…} 件）` | apps/web/src/features/social/PostEditor.tsx:299 |
| `SNS アカウントが未設定です` | apps/web/src/features/social/PostEditor.tsx:312 |
| `表記ルールのカテゴリが未設定です` | apps/web/src/features/social/PostEditor.tsx:313 |
| `${firstError.message}（ほか ${…} 件）` | apps/web/src/features/social/PostEditor.tsx:352 |
| `${…} / ${…} 文字・ハッシュタグ ${…} / ${…}` | apps/web/src/features/social/PostEditor.tsx:402 |
| `保存しています…` | apps/web/src/features/social/PostEditor.tsx:405 |
| `未保存の変更` | apps/web/src/features/social/PostEditor.tsx:407 |
| `保存できませんでした` | apps/web/src/features/social/PostEditor.tsx:409 |
| `他の人の変更があります。読み込み直してください` | apps/web/src/features/social/PostEditor.tsx:411 |
| `下書きを保存しました・${…}` | apps/web/src/features/social/PostEditor.tsx:413 |
| `まだ保存していません` | apps/web/src/features/social/PostEditor.tsx:414 |
| `投稿先` | apps/web/src/features/social/PostEditor.tsx:420 |
| `サービス` | apps/web/src/features/social/PostEditor.tsx:423 |
| `表示名` | apps/web/src/features/social/PostEditor.tsx:433 |
| `ユーザー名（@ なし）` | apps/web/src/features/social/PostEditor.tsx:442 |
| `本文` | apps/web/src/features/social/PostEditor.tsx:458 |
| `投稿する文章（ハッシュタグ・URL を含む）` | apps/web/src/features/social/PostEditor.tsx:460 |
| `本文の表記の確認箇所` | apps/web/src/features/social/PostEditor.tsx:470 |
| `「${f.suggestion}」に修正` | apps/web/src/features/social/PostEditor.tsx:475 |
| `修正` | apps/web/src/features/social/PostEditor.tsx:476 |
| `画像（${post.images.length}）` | apps/web/src/features/social/PostEditor.tsx:503 |
| `形式` | apps/web/src/features/social/PostEditor.tsx:506 |
| `画像を追加すると、並び順・代替テキスト・切り抜きを設定できます` | apps/web/src/features/social/PostEditor.tsx:520 |
| `画像` | apps/web/src/features/social/PostEditor.tsx:523 |
| `${…} 枚目の画像を読み込んでいます` | apps/web/src/features/social/PostEditor.tsx:534 |
| `${…} 枚目${…}` | apps/web/src/features/social/PostEditor.tsx:540 |
| `・この端末に無い画像です。選び直してください` | apps/web/src/features/social/PostEditor.tsx:541 |
| `代替テキスト` | apps/web/src/features/social/PostEditor.tsx:546 |
| `代替テキストを入力してください` | apps/web/src/features/social/PostEditor.tsx:549 |
| `画像の内容と、画像内の文字を短く（${…} / ${ALT_TEXT_GUIDE_MAX}）` | apps/web/src/features/social/PostEditor.tsx:551 |
| `切り抜き` | apps/web/src/features/social/PostEditor.tsx:559 |
| `元の比率` | apps/web/src/features/social/PostEditor.tsx:569 |
| `${…} 枚目を前へ移動` | apps/web/src/features/social/PostEditor.tsx:578 |
| `${…} 枚目を後ろへ移動` | apps/web/src/features/social/PostEditor.tsx:585 |
| `${…} 枚目を外す` | apps/web/src/features/social/PostEditor.tsx:592 |
| `画像を追加` | apps/web/src/features/social/PostEditor.tsx:617 |
| `制作物へ戻る` | apps/web/src/features/social/PostEditor.tsx:667 |
| `閲覧のみ（書けるのは版を提出できる人です）` | apps/web/src/features/social/PostEditor.tsx:682 |
| `版として提出` | apps/web/src/features/social/PostEditor.tsx:691,699 |
| `編集とプレビュー` | apps/web/src/features/social/PostEditor.tsx:712 |
| `編集` | apps/web/src/features/social/PostEditor.tsx:716 |
| `プレビュー` | apps/web/src/features/social/PostEditor.tsx:717 |
| `本文` | apps/web/src/features/social/PostReview.tsx:204 |
| `${…} 枚目の画像` | apps/web/src/features/social/PostReview.tsx:212 |
| `本文へのコメントです（ストーリーズには本文が出ません）` | apps/web/src/features/social/PostReview.tsx:231 |
| `このコメントは ${…} 枚目の画像に付いています。X のプレビューは 4 枚までです` | apps/web/src/features/social/PostReview.tsx:234 |
| `投稿の記録を読めません` | apps/web/src/features/social/PostReview.tsx:247 |
| `（未設定）` | apps/web/src/features/social/PostReview.tsx:289 |
| `投稿を読み込んでいます` | apps/web/src/features/social/PostReview.tsx:321 |
| `投稿用に書き出す` | apps/web/src/features/social/PostReview.tsx:341 |
| `本文をコピーしました` | apps/web/src/features/social/PostReview.tsx:352 |
| `本文をコピー` | apps/web/src/features/social/PostReview.tsx:356 |
| `ZIP で保存` | apps/web/src/features/social/PostReview.tsx:360 |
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
| `${…} 枚目の画像にコメントを付ける。矢印キーで位置を動かし、Enter で始点、もう一度 Enter で終点（同じ場所ならピン）を決めます` | apps/web/src/features/social/preview/postMarks.tsx:425 |
| `コメント ${m.meta.index}（${…} 枚目の画像${…}）` | apps/web/src/features/social/preview/postMarks.tsx:442 |
| `のピン` | apps/web/src/features/social/preview/postMarks.tsx:442 |
| `の範囲` | apps/web/src/features/social/preview/postMarks.tsx:442 |
| `このコメントの位置は、プレビューの切り抜きの外です` | apps/web/src/features/social/preview/postMarks.tsx:534 |
| `カルーセル` | apps/web/src/features/social/preview/PostPreview.tsx:173,834 |
| `投稿の画像（左右に送る）` | apps/web/src/features/social/preview/PostPreview.tsx:174 |
| `スライド` | apps/web/src/features/social/preview/PostPreview.tsx:182 |
| `前の画像` | apps/web/src/features/social/preview/PostPreview.tsx:210,703 |
| `次の画像` | apps/web/src/features/social/preview/PostPreview.tsx:220,713 |
| `画像を読み込んでいます` | apps/web/src/features/social/preview/PostPreview.tsx:272 |
| `読み込み中` | apps/web/src/features/social/preview/PostPreview.tsx:272 |
| `画像なし` | apps/web/src/features/social/preview/PostPreview.tsx:275 |
| `投稿の本文（Shift＋矢印キーで範囲を選んでコメント）` | apps/web/src/features/social/preview/PostPreview.tsx:429 |
| `コメント ${m.index}` | apps/web/src/features/social/preview/PostPreview.tsx:489 |
| `続きを読む` | apps/web/src/features/social/preview/PostPreview.tsx:514 |
| `${…}億` | apps/web/src/features/social/preview/PostPreview.tsx:546 |
| `${…}万` | apps/web/src/features/social/preview/PostPreview.tsx:547 |
| `プレビューの画面` | apps/web/src/features/social/preview/PostPreview.tsx:596,766,917 |
| `認証済み` | apps/web/src/features/social/preview/PostPreview.tsx:608,775 |
| `1分前` | apps/web/src/features/social/preview/PostPreview.tsx:641 |
| `ストーリーズ` | apps/web/src/features/social/preview/PostPreview.tsx:675 |
| `ストーリーズ（${…} / ${…}。左右に送る）` | apps/web/src/features/social/preview/PostPreview.tsx:676 |
| `1時間` | apps/web/src/features/social/preview/PostPreview.tsx:730 |
| `メッセージを送信` | apps/web/src/features/social/preview/PostPreview.tsx:738 |
| `UI と重なる範囲` | apps/web/src/features/social/preview/PostPreview.tsx:743 |
| `上 14%: アカウント名・進行バー` | apps/web/src/features/social/preview/PostPreview.tsx:744 |
| `下 20%: 返信欄` | apps/web/src/features/social/preview/PostPreview.tsx:745 |
| `投稿` | apps/web/src/features/social/preview/PostPreview.tsx:791 |
| `フォロワー` | apps/web/src/features/social/preview/PostPreview.tsx:795 |
| `フォロー中` | apps/web/src/features/social/preview/PostPreview.tsx:799,915 |
| `プロフィールを編集` | apps/web/src/features/social/preview/PostPreview.tsx:806 |
| `プロフィールをシェア` | apps/web/src/features/social/preview/PostPreview.tsx:807 |
| `表示名` | apps/web/src/features/social/preview/PostPreview.tsx:856 |
| `認証済みアカウント` | apps/web/src/features/social/preview/PostPreview.tsx:861 |
| `· 1分` | apps/web/src/features/social/preview/PostPreview.tsx:866 |
| `おすすめ` | apps/web/src/features/social/preview/PostPreview.tsx:914 |
| `投稿のプレビュー（全画面）` | apps/web/src/features/social/preview/PostPreview.tsx:1174 |
| `全画面のプレビューを閉じる` | apps/web/src/features/social/preview/PostPreview.tsx:1202 |
| `投稿のプレビュー` | apps/web/src/features/social/preview/PostPreview.tsx:1249 |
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
| `プレビューに出すアカウントです。SNS には接続しません${SOCIAL_PROFILE_MAX} 件まで。` | apps/web/src/features/social/ProfilesAdmin.tsx:45 |
| `アカウントを追加` | apps/web/src/features/social/ProfilesAdmin.tsx:55 |
| `SNS アカウントを読み込んでいます` | apps/web/src/features/social/ProfilesAdmin.tsx:59 |
| `まだありません` | apps/web/src/features/social/ProfilesAdmin.tsx:61 |
| `SNS アカウント` | apps/web/src/features/social/ProfilesAdmin.tsx:63 |
| `認証バッジ` | apps/web/src/features/social/ProfilesAdmin.tsx:78,79 |
| `フォロワー ${…}` | apps/web/src/features/social/ProfilesAdmin.tsx:88 |
| `アカウントを保存しました` | apps/web/src/features/social/ProfilesAdmin.tsx:144 |
| `アカウントを追加しました` | apps/web/src/features/social/ProfilesAdmin.tsx:144 |
| `閉じる` | apps/web/src/features/social/ProfilesAdmin.tsx:153 |
| `SNS アカウントを追加` | apps/web/src/features/social/ProfilesAdmin.tsx:154 |
| `サービス` | apps/web/src/features/social/ProfilesAdmin.tsx:160 |
| `アイコン` | apps/web/src/features/social/ProfilesAdmin.tsx:168 |
| `アイコンの画像を選択` | apps/web/src/features/social/ProfilesAdmin.tsx:174 |
| `表示名` | apps/web/src/features/social/ProfilesAdmin.tsx:193 |
| `ユーザー名（@ なし）` | apps/web/src/features/social/ProfilesAdmin.tsx:196 |
| `自己紹介` | apps/web/src/features/social/ProfilesAdmin.tsx:203 |
| `フォロワー数` | apps/web/src/features/social/ProfilesAdmin.tsx:206 |
| `0 以上の整数` | apps/web/src/features/social/ProfilesAdmin.tsx:206 |
| `認証バッジを付ける` | apps/web/src/features/social/ProfilesAdmin.tsx:213 |
| `アカウントを削除しました` | apps/web/src/features/social/ProfilesAdmin.tsx:221 |
| `このアカウントを削除` | apps/web/src/features/social/ProfilesAdmin.tsx:229 |
| `キャンセル` | apps/web/src/features/social/ProfilesAdmin.tsx:236 |
| `保存` | apps/web/src/features/social/ProfilesAdmin.tsx:243 |
| `追加` | apps/web/src/features/social/ProfilesAdmin.tsx:243 |

## features/team

83 件（73 行）

| 文字列 | 場所 |
| --- | --- |
| `「${removing.name}」を削除しました` | apps/web/src/features/team/GroupsAdmin.tsx:50 |
| `編集` | apps/web/src/features/team/GroupsAdmin.tsx:65 |
| `上へ` | apps/web/src/features/team/GroupsAdmin.tsx:68 |
| `下へ` | apps/web/src/features/team/GroupsAdmin.tsx:74 |
| `削除` | apps/web/src/features/team/GroupsAdmin.tsx:78,201 |
| `「${g.name}」の操作` | apps/web/src/features/team/GroupsAdmin.tsx:86 |
| `グループを作成` | apps/web/src/features/team/GroupsAdmin.tsx:111,145 |
| `校正者の割り当てと「@グループ名」のメンションに使います` | apps/web/src/features/team/GroupsAdmin.tsx:114 |
| `グループを読み込んでいます` | apps/web/src/features/team/GroupsAdmin.tsx:116 |
| `まだグループがありません。「グループを作成」から作成できます` | apps/web/src/features/team/GroupsAdmin.tsx:118 |
| `グループ` | apps/web/src/features/team/GroupsAdmin.tsx:120 |
| `所属 ${g.memberIds.length} 人` | apps/web/src/features/team/GroupsAdmin.tsx:125 |
| `閉じる` | apps/web/src/features/team/GroupsAdmin.tsx:142,186 |
| `グループを編集` | apps/web/src/features/team/GroupsAdmin.tsx:145 |
| `グループの名前` | apps/web/src/features/team/GroupsAdmin.tsx:148 |
| `メンションでは「@名前」と書きます（「@」は使えません）` | apps/web/src/features/team/GroupsAdmin.tsx:149 |
| `こうせいはん` | apps/web/src/features/team/GroupsAdmin.tsx:156 |
| `所属する人` | apps/web/src/features/team/GroupsAdmin.tsx:165 |
| `${MEMBER_GROUP_MEMBER_MAX} 人まで` | apps/web/src/features/team/GroupsAdmin.tsx:166 |
| `キャンセル` | apps/web/src/features/team/GroupsAdmin.tsx:174,194 |
| `保存` | apps/web/src/features/team/GroupsAdmin.tsx:181 |
| `「${removing?.name}」を削除しますか？` | apps/web/src/features/team/GroupsAdmin.tsx:187 |
| `割り当て済みの校正者は残ります` | apps/web/src/features/team/GroupsAdmin.tsx:189 |
| `「${removing.name}」を削除しました` | apps/web/src/features/team/TeamsAdmin.tsx:95 |
| `担当を追加` | apps/web/src/features/team/TeamsAdmin.tsx:127 |
| `編集` | apps/web/src/features/team/TeamsAdmin.tsx:134 |
| `上へ` | apps/web/src/features/team/TeamsAdmin.tsx:139 |
| `下へ` | apps/web/src/features/team/TeamsAdmin.tsx:145 |
| `削除` | apps/web/src/features/team/TeamsAdmin.tsx:149,339 |
| `「${t.name}」の操作` | apps/web/src/features/team/TeamsAdmin.tsx:157 |
| `担当 ${…}` | apps/web/src/features/team/TeamsAdmin.tsx:186 |
| `所属 ${t.memberIds.length} 人` | apps/web/src/features/team/TeamsAdmin.tsx:187 |
| `局を追加` | apps/web/src/features/team/TeamsAdmin.tsx:197,253 |
| `CSV で取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:201 |
| `雛形を書き出す` | apps/web/src/features/team/TeamsAdmin.tsx:205 |
| `担当を読み込んでいます` | apps/web/src/features/team/TeamsAdmin.tsx:210 |
| `まだ局がありません。「局を追加」か CSV で作成できます` | apps/web/src/features/team/TeamsAdmin.tsx:212 |
| `閉じる` | apps/web/src/features/team/TeamsAdmin.tsx:248,320,446 |
| `担当を追加（${edit.bureau.name}）` | apps/web/src/features/team/TeamsAdmin.tsx:255 |
| `局を編集` | apps/web/src/features/team/TeamsAdmin.tsx:257 |
| `担当を編集` | apps/web/src/features/team/TeamsAdmin.tsx:258 |
| `局の名前` | apps/web/src/features/team/TeamsAdmin.tsx:261 |
| `担当の名前` | apps/web/src/features/team/TeamsAdmin.tsx:261 |
| `局のコード` | apps/web/src/features/team/TeamsAdmin.tsx:275 |
| `Notion の「局」の選択肢` | apps/web/src/features/team/TeamsAdmin.tsx:275 |
| `なし` | apps/web/src/features/team/TeamsAdmin.tsx:280 |
| `絵文字` | apps/web/src/features/team/TeamsAdmin.tsx:289 |
| `所属する人` | apps/web/src/features/team/TeamsAdmin.tsx:299 |
| `この担当の制作物を非公開でも見られます` | apps/web/src/features/team/TeamsAdmin.tsx:300 |
| `キャンセル` | apps/web/src/features/team/TeamsAdmin.tsx:308,332,531 |
| `保存` | apps/web/src/features/team/TeamsAdmin.tsx:315 |
| `「${removing?.name}」を削除しますか？` | apps/web/src/features/team/TeamsAdmin.tsx:321 |
| `局を削除します。担当が残っている局は削除できません。` | apps/web/src/features/team/TeamsAdmin.tsx:325 |
| `担当を削除します。制作物が使っている担当は削除できません。` | apps/web/src/features/team/TeamsAdmin.tsx:326 |
| `局と担当.csv` | apps/web/src/features/team/TeamsAdmin.tsx:358 |
| `500 KB までの CSV を選択してください` | apps/web/src/features/team/TeamsAdmin.tsx:415 |
| `${r.created} 件を追加しました${…}` | apps/web/src/features/team/TeamsAdmin.tsx:436 |
| `（既にある ${r.existing} 件はそのまま）` | apps/web/src/features/team/TeamsAdmin.tsx:436 |
| `CSV で局と担当を取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:447 |
| `雛形と同じ列の CSV を選択してください` | apps/web/src/features/team/TeamsAdmin.tsx:449 |
| `CSV を選択` | apps/web/src/features/team/TeamsAdmin.tsx:460 |
| `所属する人を照合しています` | apps/web/src/features/team/TeamsAdmin.tsx:467 |
| `${e.line} 行目: ${e.message}` | apps/web/src/features/team/TeamsAdmin.tsx:476 |
| `新規作成: ${plan.create.length} 件・既にある: ${plan.existing} 件` | apps/web/src/features/team/TeamsAdmin.tsx:482 |
| `新規作成する局と担当` | apps/web/src/features/team/TeamsAdmin.tsx:485 |
| `所属 ${c.memberIds.length} 人` | apps/web/src/features/team/TeamsAdmin.tsx:495 |
| `確認してほしいこと` | apps/web/src/features/team/TeamsAdmin.tsx:503 |
| `${r.line} 行目` | apps/web/src/features/team/TeamsAdmin.tsx:509 |
| `「${m.key}」${…}（所属に入れません）` | apps/web/src/features/team/TeamsAdmin.tsx:517 |
| `に当たる人が複数います` | apps/web/src/features/team/TeamsAdmin.tsx:517 |
| `が見つかりません` | apps/web/src/features/team/TeamsAdmin.tsx:517 |
| `${plan.create.length} 件を取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:538 |
| `取り込む` | apps/web/src/features/team/TeamsAdmin.tsx:538 |

## features/upload

87 件（83 行）

| 文字列 | 場所 |
| --- | --- |
| `Figma 連携が未設定です` | apps/web/src/features/upload/submissionFlow.ts:183 |
| `Figma から取り込めませんでした` | apps/web/src/features/upload/submissionFlow.ts:205 |
| `ファイルを確認できませんでした` | apps/web/src/features/upload/submissionFlow.ts:229 |
| `まだ確認できていないファイルがあります` | apps/web/src/features/upload/submissionFlow.ts:250 |
| `PDF・画像・Illustrator（.ai）・InDesign（.indd）` | apps/web/src/features/upload/SubmitDialog.tsx:83 |
| `動画` | apps/web/src/features/upload/SubmitDialog.tsx:90 |
| `${failed} 件を送れませんでした。再アップロードしてから提出してください` | apps/web/src/features/upload/SubmitDialog.tsx:227 |
| `${input.noun} のファイルだけ出せます` | apps/web/src/features/upload/SubmitDialog.tsx:288 |
| `校正期日を入力してください` | apps/web/src/features/upload/SubmitDialog.tsx:319 |
| `校正期日が過ぎています。今より後の日時にしてください` | apps/web/src/features/upload/SubmitDialog.tsx:321 |
| `緊急の校正期日には日付と時刻の両方を指定してください` | apps/web/src/features/upload/SubmitDialog.tsx:325 |
| `緊急の校正期日は、通常の既定（3 日後）またはいま受付中の版の校正期日より前にしてください` | apps/web/src/features/upload/SubmitDialog.tsx:329 |
| `サインインの有効期限が切れました。もう一度サインインしてください。` | apps/web/src/features/upload/SubmitDialog.tsx:332 |
| `リンクは https:// から入れてください` | apps/web/src/features/upload/SubmitDialog.tsx:338 |
| `Figma のフレームの URL を入れてください` | apps/web/src/features/upload/SubmitDialog.tsx:340 |
| `スライドのリンクを入力してください` | apps/web/src/features/upload/SubmitDialog.tsx:342 |
| `${…} 【補足】 ${…}` | apps/web/src/features/upload/SubmitDialog.tsx:437 |
| `提出する` | apps/web/src/features/upload/SubmitDialog.tsx:474,883 |
| `アップロードを開始` | apps/web/src/features/upload/SubmitDialog.tsx:474 |
| `閉じる` | apps/web/src/features/upload/SubmitDialog.tsx:506 |
| `版を提出` | apps/web/src/features/upload/SubmitDialog.tsx:508 |
| `緊急` | apps/web/src/features/upload/SubmitDialog.tsx:515 |
| `提出すると ${accepting.label} の校正は締め切られます` | apps/web/src/features/upload/SubmitDialog.tsx:528 |
| `読み込んでいます` | apps/web/src/features/upload/SubmitDialog.tsx:533 |
| `サイトの URL` | apps/web/src/features/upload/SubmitDialog.tsx:537 |
| `Figma のフレームの URL（1 行に 1 つ）` | apps/web/src/features/upload/SubmitDialog.tsx:551 |
| `Figma 連携が未設定なので、リンクとして付けます` | apps/web/src/features/upload/SubmitDialog.tsx:555 |
| `フレームのリンクを貼ってください。画像として取り込みます` | apps/web/src/features/upload/SubmitDialog.tsx:556 |
| `${figmaFrames.length} 件の URL${…}${…}` | apps/web/src/features/upload/SubmitDialog.tsx:568 |
| `・${figmaImports.length} 件を画像として取り込みます` | apps/web/src/features/upload/SubmitDialog.tsx:570 |
| `・ノード ID の無い URL はファイル全体の埋め込み表示だけです` | apps/web/src/features/upload/SubmitDialog.tsx:573 |
| `PDF（必須、校正対象）` | apps/web/src/features/upload/SubmitDialog.tsx:595 |
| `${input.noun} をここにドロップするか、` | apps/web/src/features/upload/SubmitDialog.tsx:601 |
| `ここにファイルをドロップするか、` | apps/web/src/features/upload/SubmitDialog.tsx:602 |
| `選択` | apps/web/src/features/upload/SubmitDialog.tsx:605 |
| `ファイルを選択` | apps/web/src/features/upload/SubmitDialog.tsx:610 |
| `プレビューに表示（コメントはこのファイルに）` | apps/web/src/features/upload/SubmitDialog.tsx:622 |
| `${…}（ダウンロード用）` | apps/web/src/features/upload/SubmitDialog.tsx:623 |
| `${f.name} を外す` | apps/web/src/features/upload/SubmitDialog.tsx:627 |
| `.ai・.indd はプレビューできません。PDF か画像も付けてください` | apps/web/src/features/upload/SubmitDialog.tsx:638 |
| `スライドのリンク` | apps/web/src/features/upload/SubmitDialog.tsx:643 |
| `共有 URL（https）。校正は PDF 上` | apps/web/src/features/upload/SubmitDialog.tsx:643 |
| `版の種別` | apps/web/src/features/upload/SubmitDialog.tsx:656 |
| `通常版（第${…}版）` | apps/web/src/features/upload/SubmitDialog.tsx:659 |
| `0版（ラフ）${…}` | apps/web/src/features/upload/SubmitDialog.tsx:662 |
| `・最初の版だけ` | apps/web/src/features/upload/SubmitDialog.tsx:662 |
| `・再提出` | apps/web/src/features/upload/SubmitDialog.tsx:662 |
| `校正期日` | apps/web/src/features/upload/SubmitDialog.tsx:667 |
| `代理提出の理由` | apps/web/src/features/upload/SubmitDialog.tsx:679 |
| `主管による代理提出です。理由は版の一覧に表示します` | apps/web/src/features/upload/SubmitDialog.tsx:681 |
| `この案の意図` | apps/web/src/features/upload/SubmitDialog.tsx:686 |
| `変更点とその理由` | apps/web/src/features/upload/SubmitDialog.tsx:686 |
| `意識したこと・この表現にした理由など` | apps/web/src/features/upload/SubmitDialog.tsx:692 |
| `どこを変更したか・なぜ変更したか・この表現にした理由など` | apps/web/src/features/upload/SubmitDialog.tsx:693 |
| `今回見てほしい点` | apps/web/src/features/upload/SubmitDialog.tsx:697 |
| `まだ見てほしい点` | apps/web/src/features/upload/SubmitDialog.tsx:697 |
| `迷っていること・判断したいことなど` | apps/web/src/features/upload/SubmitDialog.tsx:703 |
| `変更で生まれた新たな迷い・まだ見てほしい点など` | apps/web/src/features/upload/SubmitDialog.tsx:704 |
| `提出前の確認` | apps/web/src/features/upload/SubmitDialog.tsx:709,711 |
| `この版の申告` | apps/web/src/features/upload/SubmitDialog.tsx:728,729 |
| `詳細（${…}専門確認${…}）` | apps/web/src/features/upload/SubmitDialog.tsx:743 |
| `補足・` | apps/web/src/features/upload/SubmitDialog.tsx:743 |
| `${requiredCount} 件` | apps/web/src/features/upload/SubmitDialog.tsx:744 |
| `補足（必要な場合のみ）` | apps/web/src/features/upload/SubmitDialog.tsx:748 |
| `リファレンス・未確定や未調整の部分・変更できない条件など` | apps/web/src/features/upload/SubmitDialog.tsx:752 |
| `外部リンク（任意）` | apps/web/src/features/upload/SubmitDialog.tsx:757 |
| `専門確認を依頼する` | apps/web/src/features/upload/SubmitDialog.tsx:766 |
| `担当者（任意）` | apps/web/src/features/upload/SubmitDialog.tsx:779 |
| `アップロード` | apps/web/src/features/upload/SubmitDialog.tsx:799 |
| `失敗: ${it.error}` | apps/web/src/features/upload/SubmitDialog.tsx:807 |
| `${it.fileName} の転送` | apps/web/src/features/upload/SubmitDialog.tsx:814 |
| `待機` | apps/web/src/features/upload/SubmitDialog.tsx:832 |
| `圧縮しています` | apps/web/src/features/upload/SubmitDialog.tsx:835,875 |
| `Figma から取り込み中` | apps/web/src/features/upload/SubmitDialog.tsx:837 |
| `転送中` | apps/web/src/features/upload/SubmitDialog.tsx:838 |
| `確認済み` | apps/web/src/features/upload/SubmitDialog.tsx:839 |
| `失敗` | apps/web/src/features/upload/SubmitDialog.tsx:840 |
| `再取り込み` | apps/web/src/features/upload/SubmitDialog.tsx:853 |
| `再アップロード` | apps/web/src/features/upload/SubmitDialog.tsx:853 |
| `確定処理中` | apps/web/src/features/upload/SubmitDialog.tsx:860 |
| `必須: ${…}` | apps/web/src/features/upload/SubmitDialog.tsx:867 |
| `キャンセルして戻る` | apps/web/src/features/upload/SubmitDialog.tsx:871 |
| `キャンセル` | apps/web/src/features/upload/SubmitDialog.tsx:871 |

## features/work

175 件（166 行）

| 文字列 | 場所 |
| --- | --- |
| `権限を読み込んでいます` | apps/web/src/features/work/AclPanel.tsx:58 |
| `個人の許可はありません` | apps/web/src/features/work/AclPanel.tsx:63 |
| `個人の許可` | apps/web/src/features/work/AclPanel.tsx:65 |
| `${name} の権限を変更・外す` | apps/web/src/features/work/AclPanel.tsx:85 |
| `権限` | apps/web/src/features/work/AclPanel.tsx:92,124 |
| `外す` | apps/web/src/features/work/AclPanel.tsx:106 |
| `ユーザーを追加` | apps/web/src/features/work/AclPanel.tsx:118 |
| `追加` | apps/web/src/features/work/AclPanel.tsx:143 |
| `変更履歴` | apps/web/src/features/work/AclPanel.tsx:155 |
| `権限の変更履歴` | apps/web/src/features/work/AclPanel.tsx:156 |
| `追加 ${g.granter?.name} ${…}${…}` | apps/web/src/features/work/AclPanel.tsx:168 |
| `・外した ${…} ${…}` | apps/web/src/features/work/AclPanel.tsx:170 |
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
| `（コピー）` | apps/web/src/features/work/DuplicateWorkDialog.tsx:11 |
| `制作物を複製` | apps/web/src/features/work/DuplicateWorkDialog.tsx:44 |
| `複製して登録` | apps/web/src/features/work/DuplicateWorkDialog.tsx:45 |
| `「${form.title}」を登録しました` | apps/web/src/features/work/DuplicateWorkDialog.tsx:52 |
| `開く` | apps/web/src/features/work/DuplicateWorkDialog.tsx:54 |
| `閉じる` | apps/web/src/features/work/EditWorkDialog.tsx:81 |
| `制作物を編集` | apps/web/src/features/work/EditWorkDialog.tsx:82 |
| `キャンセル` | apps/web/src/features/work/EditWorkDialog.tsx:94 |
| `保存` | apps/web/src/features/work/EditWorkDialog.tsx:101 |
| `制作物の集計_${…}.csv` | apps/web/src/features/work/ExportStatsDialog.tsx:30 |
| `${rows.length} 件の制作物を書き出しました` | apps/web/src/features/work/ExportStatsDialog.tsx:33 |
| `閉じる` | apps/web/src/features/work/ExportStatsDialog.tsx:39 |
| `集計を CSV で書き出す` | apps/web/src/features/work/ExportStatsDialog.tsx:40 |
| `制作物ごとの集計を CSV で書き出します` | apps/web/src/features/work/ExportStatsDialog.tsx:42 |
| `担当でフィルター` | apps/web/src/features/work/ExportStatsDialog.tsx:43 |
| `キャンセル` | apps/web/src/features/work/ExportStatsDialog.tsx:48 |
| `書き出す` | apps/web/src/features/work/ExportStatsDialog.tsx:56 |
| `制作物の一括登録.csv` | apps/web/src/features/work/ImportWorksDialog.tsx:32 |
| `同名が複数` | apps/web/src/features/work/ImportWorksDialog.tsx:45 |
| `見つからない` | apps/web/src/features/work/ImportWorksDialog.tsx:45,71 |
| `同名の担当が複数` | apps/web/src/features/work/ImportWorksDialog.tsx:71 |
| `2 MB までの CSV を選択してください` | apps/web/src/features/work/ImportWorksDialog.tsx:137 |
| `${ids.length} 件の制作物を登録しました${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:169 |
| `（確認が必要な ${blocked} 行は登録していません）` | apps/web/src/features/work/ImportWorksDialog.tsx:169 |
| `登録できない行があったため、1 件も登録していません。CSV を直して読み込み直してください` | apps/web/src/features/work/ImportWorksDialog.tsx:176 |
| `閉じる` | apps/web/src/features/work/ImportWorksDialog.tsx:186 |
| `CSV で制作物を一括登録` | apps/web/src/features/work/ImportWorksDialog.tsx:187 |
| `雛形と同じ列の CSV を選択してください（書き方は雛形の見出し行に）` | apps/web/src/features/work/ImportWorksDialog.tsx:190 |
| `CSV を選択` | apps/web/src/features/work/ImportWorksDialog.tsx:202 |
| `雛形を書き出す` | apps/web/src/features/work/ImportWorksDialog.tsx:206 |
| `担当者と担当を照合しています` | apps/web/src/features/work/ImportWorksDialog.tsx:213 |
| `読み込んだ内容` | apps/web/src/features/work/ImportWorksDialog.tsx:218 |
| `行 ${preview.rows.length}` | apps/web/src/features/work/ImportWorksDialog.tsx:219 |
| `登録できる ${ready.length}` | apps/web/src/features/work/ImportWorksDialog.tsx:222 |
| `${…}確認が必要 ${blocked}` | apps/web/src/features/work/ImportWorksDialog.tsx:225 |
| `ファイルの問題` | apps/web/src/features/work/ImportWorksDialog.tsx:229 |
| `登録する制作物` | apps/web/src/features/work/ImportWorksDialog.tsx:239 |
| `${r.row.line} 行目` | apps/web/src/features/work/ImportWorksDialog.tsx:248 |
| `（制作物名なし）` | apps/web/src/features/work/ImportWorksDialog.tsx:250 |
| `区分なし` | apps/web/src/features/work/ImportWorksDialog.tsx:255 |
| `${…}・${…}・制作者 ${…}・統括 ${…}・担当 ${…}・制作担当 ${…}・校了者 ${…}${…}${…}・納期 ${…}${…}${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:256 |
| `媒体なし` | apps/web/src/features/work/ImportWorksDialog.tsx:256 |
| `（${r.row.approvalQuorum} 人で校了）` | apps/web/src/features/work/ImportWorksDialog.tsx:261 |
| `・関係者 ${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:263 |
| `・タグ ${…}` | apps/web/src/features/work/ImportWorksDialog.tsx:265 |
| `ファイルの問題（上）を直してください` | apps/web/src/features/work/ImportWorksDialog.tsx:268 |
| `登録する` | apps/web/src/features/work/ImportWorksDialog.tsx:273,286 |
| `確認が必要` | apps/web/src/features/work/ImportWorksDialog.tsx:273 |
| `キャンセル` | apps/web/src/features/work/ImportWorksDialog.tsx:283 |
| `${ready.length} 件を登録する` | apps/web/src/features/work/ImportWorksDialog.tsx:286 |
| `制作物を登録` | apps/web/src/features/work/NewWorkDialog.tsx:29 |
| `登録` | apps/web/src/features/work/NewWorkDialog.tsx:30 |
| `閉じる` | apps/web/src/features/work/NewWorkDialog.tsx:82 |
| `キャンセル` | apps/web/src/features/work/NewWorkDialog.tsx:89 |
| `${first.name} ほか${rest.length}人` | apps/web/src/features/work/ReviewersCell.tsx:16 |
| `${w.title} の担当者を選ぶ（いま: ${…}）` | apps/web/src/features/work/ReviewersCell.tsx:30 |
| `なし` | apps/web/src/features/work/ReviewersCell.tsx:30 |
| `閉じる` | apps/web/src/features/work/ReviewersDialog.tsx:31 |
| `担当者を選ぶ` | apps/web/src/features/work/ReviewersDialog.tsx:32 |
| `担当者` | apps/web/src/features/work/ReviewersDialog.tsx:37 |
| `いまの版から反映します` | apps/web/src/features/work/ReviewersDialog.tsx:38 |
| `キャンセル` | apps/web/src/features/work/ReviewersDialog.tsx:42 |
| `保存` | apps/web/src/features/work/ReviewersDialog.tsx:45 |
| `「${tag}」を追加しました` | apps/web/src/features/work/TagPicker.tsx:126 |
| `「${tag}」を外しました` | apps/web/src/features/work/TagPicker.tsx:130 |
| `「${last}」を外しました` | apps/web/src/features/work/TagPicker.tsx:168 |
| `タグ` | apps/web/src/features/work/TagPicker.tsx:180 |
| `選んだタグ` | apps/web/src/features/work/TagPicker.tsx:198 |
| `${t} を外す` | apps/web/src/features/work/TagPicker.tsx:205 |
| `タグを選ぶ・書く` | apps/web/src/features/work/TagPicker.tsx:229 |
| `タグの候補` | apps/web/src/features/work/TagPicker.tsx:250 |
| `「${row.label}」を作成` | apps/web/src/features/work/TagPicker.tsx:268 |
| `タグは ${WORK_TAG_MAX} 個までです` | apps/web/src/features/work/TagPicker.tsx:278 |
| `なし` | apps/web/src/features/work/TeamSelect.tsx:58 |
| `${b.name}（局全体）` | apps/web/src/features/work/TeamSelect.tsx:62 |
| `閉じる` | apps/web/src/features/work/TransferCreatorsDialog.tsx:53 |
| `制作者を変更` | apps/web/src/features/work/TransferCreatorsDialog.tsx:54 |
| `新しい制作者を選んで保存してください。` | apps/web/src/features/work/TransferCreatorsDialog.tsx:56 |
| `制作者` | apps/web/src/features/work/TransferCreatorsDialog.tsx:58 |
| `キャンセル` | apps/web/src/features/work/TransferCreatorsDialog.tsx:69 |
| `保存` | apps/web/src/features/work/TransferCreatorsDialog.tsx:72 |
| `プレビューを読み込んでいます` | apps/web/src/features/work/WorkDetailPreview.tsx:22 |
| `PDF を取得しています` | apps/web/src/features/work/WorkDetailPreview.tsx:24 |
| `PDF を表示しています` | apps/web/src/features/work/WorkDetailPreview.tsx:28 |
| `制作者` | apps/web/src/features/work/WorkForm.tsx:285 |
| `統括` | apps/web/src/features/work/WorkForm.tsx:291 |
| `校正者` | apps/web/src/features/work/WorkForm.tsx:306 |
| `未選択` | apps/web/src/features/work/WorkForm.tsx:337 |
| `基本` | apps/web/src/features/work/WorkForm.tsx:414,448 |
| `制作物名` | apps/web/src/features/work/WorkForm.tsx:415,449 |
| `目的・用途` | apps/web/src/features/work/WorkForm.tsx:423,457 |
| `ジャンル` | apps/web/src/features/work/WorkForm.tsx:426,461 |
| `選ぶと区分と媒体の既定が入ります` | apps/web/src/features/work/WorkForm.tsx:426,461 |
| `仕上がり日` | apps/web/src/features/work/WorkForm.tsx:430,511 |
| `人` | apps/web/src/features/work/WorkForm.tsx:439 |
| `媒体` | apps/web/src/features/work/WorkForm.tsx:464 |
| `担当と人` | apps/web/src/features/work/WorkForm.tsx:477 |
| `担当` | apps/web/src/features/work/WorkForm.tsx:479 |
| `制作担当` | apps/web/src/features/work/WorkForm.tsx:481 |
| `1 つ（あとから変更できます）` | apps/web/src/features/work/WorkForm.tsx:482 |
| `関係担当` | apps/web/src/features/work/WorkForm.tsx:487 |
| `関係者` | apps/web/src/features/work/WorkForm.tsx:501 |
| `見るだけの人です（非公開でも見られます）` | apps/web/src/features/work/WorkForm.tsx:502 |
| `日程と入稿` | apps/web/src/features/work/WorkForm.tsx:508 |
| `校了目標日` | apps/web/src/features/work/WorkForm.tsx:518 |
| `入稿日・投稿日・印刷日` | apps/web/src/features/work/WorkForm.tsx:523 |
| `入稿あり（印刷所などへ入稿する制作物）` | apps/web/src/features/work/WorkForm.tsx:533 |
| `印刷する部数/枚数/個数` | apps/web/src/features/work/WorkForm.tsx:539 |
| `サイズ・尺` | apps/web/src/features/work/WorkForm.tsx:549 |
| `A4、1080×1350、30 秒 など` | apps/web/src/features/work/WorkForm.tsx:549 |
| `制作日数` | apps/web/src/features/work/WorkForm.tsx:556 |
| `詳細設定（制作物 ID・区分${…}）` | apps/web/src/features/work/WorkForm.tsx:577 |
| `・SNS アカウント` | apps/web/src/features/work/WorkForm.tsx:578 |
| `区分` | apps/web/src/features/work/WorkForm.tsx:581 |
| `SNS アカウント` | apps/web/src/features/work/WorkForm.tsx:590 |
| `未設定` | apps/web/src/features/work/WorkForm.tsx:592 |
| `情報を編集` | apps/web/src/features/work/WorkRowMenu.tsx:64 |
| `制作者を変更` | apps/web/src/features/work/WorkRowMenu.tsx:66 |
| `複製` | apps/web/src/features/work/WorkRowMenu.tsx:82 |
| `同じ情報で新しい制作物を登録します` | apps/web/src/features/work/WorkRowMenu.tsx:83 |
| `${w.title} の操作` | apps/web/src/features/work/WorkRowMenu.tsx:91 |
| `操作` | apps/web/src/features/work/WorkRowMenu.tsx:97 |
| `進行中に戻しました` | apps/web/src/features/work/WorksTable.tsx:91 |
| `中止しました` | apps/web/src/features/work/WorksTable.tsx:91 |
| `制作物一覧` | apps/web/src/features/work/WorksTable.tsx:114 |
| `制作物名` | apps/web/src/features/work/WorksTable.tsx:130 |
| `状態` | apps/web/src/features/work/WorksTable.tsx:131 |
| `版` | apps/web/src/features/work/WorksTable.tsx:132 |
| `校正期日` | apps/web/src/features/work/WorksTable.tsx:133 |
| `校了目標日` | apps/web/src/features/work/WorksTable.tsx:134 |
| `担当` | apps/web/src/features/work/WorksTable.tsx:135 |
| `制作担当` | apps/web/src/features/work/WorksTable.tsx:136 |
| `制作者` | apps/web/src/features/work/WorksTable.tsx:137 |
| `担当者` | apps/web/src/features/work/WorksTable.tsx:138 |
| `校了者` | apps/web/src/features/work/WorksTable.tsx:139 |
| `操作` | apps/web/src/features/work/WorksTable.tsx:142 |
| `閉じる` | apps/web/src/features/work/WorksTable.tsx:170 |
| `「${cancelTarget.title}」を中止しますか？` | apps/web/src/features/work/WorksTable.tsx:171 |
| `中止すると元に戻せません` | apps/web/src/features/work/WorksTable.tsx:173 |
| `キャンセル` | apps/web/src/features/work/WorksTable.tsx:177 |
| `中止する` | apps/web/src/features/work/WorksTable.tsx:184 |
| `予定提出 ${…}` | apps/web/src/features/work/WorksTable.tsx:283 |

## features/workspace

1 件（1 行）

| 文字列 | 場所 |
| --- | --- |
| `${count} 件` | apps/web/src/features/workspace/parts.tsx:135 |

## features/writing

202 件（174 行）

| 文字列 | 場所 |
| --- | --- |
| `文章を書く` | apps/web/src/features/writing/authoring.ts:5 |
| `投稿を作る` | apps/web/src/features/writing/authoring.ts:6 |
| `文章エディタで開く` | apps/web/src/features/writing/EditorMismatch.tsx:18 |
| `投稿エディタで開く` | apps/web/src/features/writing/EditorMismatch.tsx:19 |
| `この制作物は文章エディタで書きます` | apps/web/src/features/writing/EditorMismatch.tsx:24 |
| `この制作物は投稿エディタで書きます` | apps/web/src/features/writing/EditorMismatch.tsx:25 |
| `制作物に戻る` | apps/web/src/features/writing/EditorMismatch.tsx:60,129 |
| `${…}の下書きがあります。${…}で書き始めると置き換わります` | apps/web/src/features/writing/EditorMismatch.tsx:115 |
| `下書きを置き換えて書き始める` | apps/web/src/features/writing/EditorMismatch.tsx:122 |
| `標準テキスト` | apps/web/src/features/writing/extensions.ts:62 |
| `見出し 1` | apps/web/src/features/writing/extensions.ts:63 |
| `見出し 2` | apps/web/src/features/writing/extensions.ts:64 |
| `見出し 3` | apps/web/src/features/writing/extensions.ts:65 |
| `文字の色・揃え・上付き/下付きは原文では表せません。原文で書き換えると、それらの書式は消えます` | apps/web/src/features/writing/MarkdownSource.tsx:111 |
| `Markdown の原文` | apps/web/src/features/writing/MarkdownSource.tsx:118 |
| `文字の書式` | apps/web/src/features/writing/MobileFormatBar.tsx:88,143 |
| `段落スタイル` | apps/web/src/features/writing/MobileFormatBar.tsx:90 |
| `太字` | apps/web/src/features/writing/MobileFormatBar.tsx:91 |
| `斜体` | apps/web/src/features/writing/MobileFormatBar.tsx:92 |
| `下線` | apps/web/src/features/writing/MobileFormatBar.tsx:93 |
| `取り消し線` | apps/web/src/features/writing/MobileFormatBar.tsx:94 |
| `ハイライト` | apps/web/src/features/writing/MobileFormatBar.tsx:95 |
| `段落とリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:99,144 |
| `箇条書き` | apps/web/src/features/writing/MobileFormatBar.tsx:101 |
| `番号付きリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:102 |
| `チェックリスト` | apps/web/src/features/writing/MobileFormatBar.tsx:103 |
| `インデント減` | apps/web/src/features/writing/MobileFormatBar.tsx:104 |
| `インデント増` | apps/web/src/features/writing/MobileFormatBar.tsx:105 |
| `挿入` | apps/web/src/features/writing/MobileFormatBar.tsx:109,157 |
| `リンク` | apps/web/src/features/writing/MobileFormatBar.tsx:111 |
| `表` | apps/web/src/features/writing/MobileFormatBar.tsx:112 |
| `区切り線` | apps/web/src/features/writing/MobileFormatBar.tsx:113 |
| `引用` | apps/web/src/features/writing/MobileFormatBar.tsx:114 |
| `書式` | apps/web/src/features/writing/MobileFormatBar.tsx:139 |
| `元に戻す` | apps/web/src/features/writing/MobileFormatBar.tsx:141 |
| `やり直す` | apps/web/src/features/writing/MobileFormatBar.tsx:142 |
| `その他` | apps/web/src/features/writing/MobileFormatBar.tsx:145 |
| `キーボードを閉じる` | apps/web/src/features/writing/MobileFormatBar.tsx:147 |
| `挿入を閉じる` | apps/web/src/features/writing/MobileFormatBar.tsx:157 |
| `閉じる` | apps/web/src/features/writing/WriteDialogs.tsx:38,109,192 |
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
| `完了` | apps/web/src/features/writing/WriteDialogs.tsx:140,213 |
| `一般` | apps/web/src/features/writing/WriteDialogs.tsx:149 |
| `元に戻す / やり直す` | apps/web/src/features/writing/WriteDialogs.tsx:151 |
| `検索 / 検索と置換` | apps/web/src/features/writing/WriteDialogs.tsx:153 |
| `印刷` | apps/web/src/features/writing/WriteDialogs.tsx:155 |
| `ショートカット一覧` | apps/web/src/features/writing/WriteDialogs.tsx:156 |
| `文字書式` | apps/web/src/features/writing/WriteDialogs.tsx:160 |
| `太字 / 斜体 / 下線` | apps/web/src/features/writing/WriteDialogs.tsx:162 |
| `取り消し線` | apps/web/src/features/writing/WriteDialogs.tsx:163 |
| `ハイライト` | apps/web/src/features/writing/WriteDialogs.tsx:164 |
| `書式をクリア` | apps/web/src/features/writing/WriteDialogs.tsx:165 |
| `段落書式` | apps/web/src/features/writing/WriteDialogs.tsx:169 |
| `標準テキスト` | apps/web/src/features/writing/WriteDialogs.tsx:171 |
| `見出し 1〜3` | apps/web/src/features/writing/WriteDialogs.tsx:172,180 |
| `番号付き / 箇条書き / チェックリスト` | apps/web/src/features/writing/WriteDialogs.tsx:173 |
| `インデント減 / 増（リスト）` | apps/web/src/features/writing/WriteDialogs.tsx:174 |
| `マークダウン（行頭で入力）` | apps/web/src/features/writing/WriteDialogs.tsx:178 |
| `箇条書き / 番号付き` | apps/web/src/features/writing/WriteDialogs.tsx:181 |
| `チェックリスト` | apps/web/src/features/writing/WriteDialogs.tsx:182 |
| `引用 / 区切り線` | apps/web/src/features/writing/WriteDialogs.tsx:183 |
| `太字 / 斜体 / 取り消し線` | apps/web/src/features/writing/WriteDialogs.tsx:184 |
| `**文字** / *文字* / ~~文字~~` | apps/web/src/features/writing/WriteDialogs.tsx:184 |
| `キーボード ショートカット` | apps/web/src/features/writing/WriteDialogs.tsx:193 |
| `概要` | apps/web/src/features/writing/WriteEditor.tsx:54,876 |
| `検索と置換` | apps/web/src/features/writing/WriteEditor.tsx:55,877 |
| `表記` | apps/web/src/features/writing/WriteEditor.tsx:56,878 |
| `コメント` | apps/web/src/features/writing/WriteEditor.tsx:57,879 |
| `原稿を読み込んでいます` | apps/web/src/features/writing/WriteEditor.tsx:99 |
| `共同原稿を用意しています` | apps/web/src/features/writing/WriteEditor.tsx:109 |
| `共同原稿を読み込んでいます` | apps/web/src/features/writing/WriteEditor.tsx:149 |
| `ここに入力するか、# で見出し、- で箇条書き` | apps/web/src/features/writing/WriteEditor.tsx:289 |
| `本文` | apps/web/src/features/writing/WriteEditor.tsx:304 |
| `保存しています…` | apps/web/src/features/writing/WriteEditor.tsx:549 |
| `未保存の変更` | apps/web/src/features/writing/WriteEditor.tsx:551 |
| `保存できませんでした` | apps/web/src/features/writing/WriteEditor.tsx:553 |
| `他の人の変更があります` | apps/web/src/features/writing/WriteEditor.tsx:555,822 |
| `下書きを保存しました・${…}` | apps/web/src/features/writing/WriteEditor.tsx:557 |
| `まだ保存していません` | apps/web/src/features/writing/WriteEditor.tsx:558 |
| `サイドパネル` | apps/web/src/features/writing/WriteEditor.tsx:577,705,749,761 |
| `制作物へ戻る` | apps/web/src/features/writing/WriteEditor.tsx:600 |
| `閲覧のみ` | apps/web/src/features/writing/WriteEditor.tsx:615 |
| `原文（Markdown）で編集` | apps/web/src/features/writing/WriteEditor.tsx:621 |
| `版として提出` | apps/web/src/features/writing/WriteEditor.tsx:633,641 |
| `${…} 文字` | apps/web/src/features/writing/WriteEditor.tsx:696 |
| `閉じる` | apps/web/src/features/writing/WriteEditor.tsx:808 |
| `他の人が先に保存しました` | apps/web/src/features/writing/WriteEditor.tsx:809 |
| `${…} さんが ${…} に保存しました` | apps/web/src/features/writing/WriteEditor.tsx:812 |
| `別の人` | apps/web/src/features/writing/WriteEditor.tsx:812 |
| `読み込むと、保存していない変更は消えます` | apps/web/src/features/writing/WriteEditor.tsx:816 |
| `今は読み込まない` | apps/web/src/features/writing/WriteEditor.tsx:824 |
| `最新を読み込む` | apps/web/src/features/writing/WriteEditor.tsx:827,836 |
| `再試行` | apps/web/src/features/writing/WriteEditor.tsx:840 |
| `段落スタイル` | apps/web/src/features/writing/WriteEditor.tsx:858 |
| `書式をクリア` | apps/web/src/features/writing/WriteEditor.tsx:873 |
| `文字カウント` | apps/web/src/features/writing/WriteEditor.tsx:880 |
| `Markdown でダウンロード` | apps/web/src/features/writing/WriteEditor.tsx:881 |
| `その他` | apps/web/src/features/writing/WriteEditor.tsx:883 |
| `見出しがここに出ます` | apps/web/src/features/writing/WritePanels.tsx:52 |
| `ドキュメントの概要` | apps/web/src/features/writing/WritePanels.tsx:54 |
| `（空の見出し）` | apps/web/src/features/writing/WritePanels.tsx:62 |
| `検索` | apps/web/src/features/writing/WritePanels.tsx:109 |
| `語句` | apps/web/src/features/writing/WritePanels.tsx:122 |
| `${…} / ${n} 件` | apps/web/src/features/writing/WritePanels.tsx:127 |
| `見つかりません` | apps/web/src/features/writing/WritePanels.tsx:127 |
| `前へ（Shift+Enter）` | apps/web/src/features/writing/WritePanels.tsx:131 |
| `次へ（Enter）` | apps/web/src/features/writing/WritePanels.tsx:138 |
| `大文字と小文字を区別` | apps/web/src/features/writing/WritePanels.tsx:145 |
| `置換後の文字列` | apps/web/src/features/writing/WritePanels.tsx:148 |
| `置換` | apps/web/src/features/writing/WritePanels.tsx:157 |
| `${count} 件を置き換えました` | apps/web/src/features/writing/WritePanels.tsx:164 |
| `すべて置換` | apps/web/src/features/writing/WritePanels.tsx:167 |
| `まだ提出した版がありません` | apps/web/src/features/writing/WritePanels.tsx:205 |
| `${label} に未対応のコメントはありません` | apps/web/src/features/writing/WritePanels.tsx:207 |
| `${label} の未対応のコメント` | apps/web/src/features/writing/WritePanels.tsx:219 |
| `直近の版のコメント` | apps/web/src/features/writing/WritePanels.tsx:220 |
| `・位置なし` | apps/web/src/features/writing/WritePanels.tsx:230 |
| `・本文に見つかりません（直し済みかもしれません）` | apps/web/src/features/writing/WritePanels.tsx:231 |
| `標準テキスト` | apps/web/src/features/writing/WriteToolbar.tsx:180 |
| `書式` | apps/web/src/features/writing/WriteToolbar.tsx:189 |
| `元に戻す` | apps/web/src/features/writing/WriteToolbar.tsx:192 |
| `やり直す` | apps/web/src/features/writing/WriteToolbar.tsx:200 |
| `段落スタイル: ${styleLabel}` | apps/web/src/features/writing/WriteToolbar.tsx:211 |
| `段落スタイル` | apps/web/src/features/writing/WriteToolbar.tsx:219 |
| `文字の書式` | apps/web/src/features/writing/WriteToolbar.tsx:221 |
| `太字` | apps/web/src/features/writing/WriteToolbar.tsx:224 |
| `斜体` | apps/web/src/features/writing/WriteToolbar.tsx:233 |
| `下線` | apps/web/src/features/writing/WriteToolbar.tsx:242 |
| `ハイライト` | apps/web/src/features/writing/WriteToolbar.tsx:252,372 |
| `リンクを挿入` | apps/web/src/features/writing/WriteToolbar.tsx:264 |
| `リスト` | apps/web/src/features/writing/WriteToolbar.tsx:272 |
| `チェックリスト` | apps/web/src/features/writing/WriteToolbar.tsx:275,390 |
| `箇条書き` | apps/web/src/features/writing/WriteToolbar.tsx:284,397 |
| `番号付きリスト` | apps/web/src/features/writing/WriteToolbar.tsx:293,404 |
| `インデント減` | apps/web/src/features/writing/WriteToolbar.tsx:306,415 |
| `インデント増` | apps/web/src/features/writing/WriteToolbar.tsx:314,422 |
| `編集の見せ方` | apps/web/src/features/writing/WriteToolbar.tsx:325 |
| `原文` | apps/web/src/features/writing/WriteToolbar.tsx:331 |
| `プレビュー` | apps/web/src/features/writing/WriteToolbar.tsx:336 |
| `その他` | apps/web/src/features/writing/WriteToolbar.tsx:343 |
| `取り消し線` | apps/web/src/features/writing/WriteToolbar.tsx:362 |
| `引用` | apps/web/src/features/writing/WriteToolbar.tsx:367 |
| `原文（Markdown）で編集` | apps/web/src/features/writing/WriteToolbar.tsx:379 |
| `表を挿入` | apps/web/src/features/writing/WriteToolbar.tsx:430 |
| `表の編集` | apps/web/src/features/writing/WriteToolbar.tsx:433 |
| `区切り線を挿入` | apps/web/src/features/writing/WriteToolbar.tsx:436 |
| `書式をクリア` | apps/web/src/features/writing/WriteToolbar.tsx:437 |
| `検索と置換` | apps/web/src/features/writing/WriteToolbar.tsx:441 |
| `文字カウント` | apps/web/src/features/writing/WriteToolbar.tsx:447 |
| `キーボード ショートカット` | apps/web/src/features/writing/WriteToolbar.tsx:453 |
| `印刷` | apps/web/src/features/writing/WriteToolbar.tsx:459 |
| `HTML でダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:462 |
| `Markdown でダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:468 |
| `テキストでダウンロード` | apps/web/src/features/writing/WriteToolbar.tsx:474 |
| `行を上に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:483 |
| `行を下に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:484 |
| `列を左に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:485 |
| `列を右に挿入` | apps/web/src/features/writing/WriteToolbar.tsx:486 |
| `行を削除` | apps/web/src/features/writing/WriteToolbar.tsx:487 |
| `列を削除` | apps/web/src/features/writing/WriteToolbar.tsx:488 |
| `表を削除` | apps/web/src/features/writing/WriteToolbar.tsx:489 |

## 共通 integrations

11 件（11 行）

| 文字列 | 場所 |
| --- | --- |
| `ファイルが途中で欠けました。もう一度アップロードしてください。` | apps/web/src/integrations/api.ts:80 |
| `ファイルをアップロードできませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:83 |
| `取り込みを開始できませんでした` | apps/web/src/integrations/api.ts:193 |
| `取り込みの状態を取得できませんでした` | apps/web/src/integrations/api.ts:200 |
| `取り込みを完了できませんでした` | apps/web/src/integrations/api.ts:207 |
| `取り込みは継続中です。時間をおいて再試行してください` | apps/web/src/integrations/api.ts:210 |
| `取り込みに失敗しました` | apps/web/src/integrations/api.ts:221 |
| `Figma 連携が未設定です。書き出した PNG/PDF を添付してください` | apps/web/src/integrations/api.ts:241 |
| `Figma から取り込めませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:242 |
| `ファイルが途中で欠けました。もう一度添付してください。` | apps/web/src/integrations/api.ts:309 |
| `ファイルを添付できませんでした。もう一度お試しください。` | apps/web/src/integrations/api.ts:312 |

## 共通 lib

250 件（229 行）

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
| `校了` | apps/web/src/lib/labels.ts:6,69,103 |
| `中止` | apps/web/src/lib/labels.ts:7 |
| `準備中` | apps/web/src/lib/labels.ts:10 |
| `校正中` | apps/web/src/lib/labels.ts:11 |
| `次版作成中` | apps/web/src/lib/labels.ts:12 |
| `無効` | apps/web/src/lib/labels.ts:13 |
| `校正期日を過ぎた` | apps/web/src/lib/labels.ts:16 |
| `新しい版が出た` | apps/web/src/lib/labels.ts:17 |
| `無効にした` | apps/web/src/lib/labels.ts:18 |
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
| `参考` | apps/web/src/lib/labels.ts:36 |
| `未対応` | apps/web/src/lib/labels.ts:39 |
| `確認済み` | apps/web/src/lib/labels.ts:40,91 |
| `反映する` | apps/web/src/lib/labels.ts:41 |
| `反映しない` | apps/web/src/lib/labels.ts:42 |
| `次の版で対応` | apps/web/src/lib/labels.ts:43 |
| `反映済み` | apps/web/src/lib/labels.ts:44 |
| `未確認` | apps/web/src/lib/labels.ts:47 |
| `閲覧済み` | apps/web/src/lib/labels.ts:48 |
| `校正完了` | apps/web/src/lib/labels.ts:49 |
| `免除` | apps/web/src/lib/labels.ts:50,92 |
| `校正` | apps/web/src/lib/labels.ts:53 |
| `編集` | apps/web/src/lib/labels.ts:54 |
| `管理` | apps/web/src/lib/labels.ts:55 |
| `画像` | apps/web/src/lib/labels.ts:59 |
| `文章` | apps/web/src/lib/labels.ts:60 |
| `SNS 投稿` | apps/web/src/lib/labels.ts:61 |
| `動画` | apps/web/src/lib/labels.ts:62 |
| `その他` | apps/web/src/lib/labels.ts:65 |
| `校了する` | apps/web/src/lib/labels.ts:68 |
| `未対応のまま校了` | apps/web/src/lib/labels.ts:70 |
| `再開` | apps/web/src/lib/labels.ts:71,104 |
| `校了済みのため、コメントできません` | apps/web/src/lib/labels.ts:74 |
| `新しい版が出たため、この版の校正は終わりました` | apps/web/src/lib/labels.ts:75 |
| `校正期日を過ぎたため、この版の校正は終わりました` | apps/web/src/lib/labels.ts:76 |
| `この版の校正は終わりました` | apps/web/src/lib/labels.ts:77 |
| `この版は無効です` | apps/web/src/lib/labels.ts:78 |
| `最新の版ではありません` | apps/web/src/lib/labels.ts:79 |
| `この制作物にコメントする権限がありません` | apps/web/src/lib/labels.ts:80 |
| `変更点` | apps/web/src/lib/labels.ts:84 |
| `提出前の確認` | apps/web/src/lib/labels.ts:85 |
| `原本（.ai・.indd）` | apps/web/src/lib/labels.ts:86 |
| `代理提出の理由` | apps/web/src/lib/labels.ts:87 |
| `未完了` | apps/web/src/lib/labels.ts:90 |
| `版の提出` | apps/web/src/lib/labels.ts:95 |
| `校正の割り当て` | apps/web/src/lib/labels.ts:96 |
| `コメント` | apps/web/src/lib/labels.ts:97 |
| `反映するかどうか` | apps/web/src/lib/labels.ts:98 |
| `担当者` | apps/web/src/lib/labels.ts:99 |
| `専門確認の依頼` | apps/web/src/lib/labels.ts:100 |
| `専門確認の完了` | apps/web/src/lib/labels.ts:101 |
| `校正期日が近い` | apps/web/src/lib/labels.ts:102 |
| `版を無効にした` | apps/web/src/lib/labels.ts:105 |
| `自動校正` | apps/web/src/lib/labels.ts:106 |
| `表記ルールの提案` | apps/web/src/lib/labels.ts:107 |
| `提案の結果` | apps/web/src/lib/labels.ts:108 |
| `進行中に戻す` | apps/web/src/lib/labels.ts:111 |
| `中止する` | apps/web/src/lib/labels.ts:112 |
| `ファイルをアップロードできませんでした。再送すると送信済みの部分から再開します。` | apps/web/src/lib/multipartUpload.ts:55 |
| `その他` | apps/web/src/lib/push.ts:74 |
| `ブラウザ` | apps/web/src/lib/push.ts:83 |
| `準備中です。少し待ってからやり直してください` | apps/web/src/lib/push.ts:93 |
| `この端末の通知を設定できませんでした` | apps/web/src/lib/push.ts:104 |
| `新しいバージョンがあります` | apps/web/src/lib/pwa.ts:22 |
| `更新` | apps/web/src/lib/pwa.ts:22 |
| `閉じる` | apps/web/src/lib/pwa.ts:24,163 |
| `オフラインです。つながるまで最新の内容は表示されず、保存も完了しません` | apps/web/src/lib/pwa.ts:159 |
| `オンラインに戻りました` | apps/web/src/lib/pwa.ts:168 |
| `たった今` | apps/web/src/lib/relativeTime.ts:24 |
| `${r.value} 分前` | apps/web/src/lib/relativeTime.ts:26 |
| `${r.value} 時間前` | apps/web/src/lib/relativeTime.ts:28 |
| `未提出` | apps/web/src/lib/stageInfo.ts:6 |
| `校正中` | apps/web/src/lib/stageInfo.ts:7 |
| `次版作成中` | apps/web/src/lib/stageInfo.ts:8 |
| `保留` | apps/web/src/lib/stageInfo.ts:9 |
| `校了` | apps/web/src/lib/stageInfo.ts:10 |
| `閉じる` | apps/web/src/lib/toast.ts:58 |

## 共通 ui

60 件（54 行）

| 文字列 | 場所 |
| --- | --- |
| `操作` | apps/web/src/ui/ActionSheet.tsx:93,114 |
| `校正システム` | apps/web/src/ui/AppBarSlot.tsx:6 |
| `${label}で並べ替え` | apps/web/src/ui/DataTable.tsx:83 |
| `件数` | apps/web/src/ui/DataTable.tsx:136 |
| `前のページ` | apps/web/src/ui/DataTable.tsx:137 |
| `次のページ` | apps/web/src/ui/DataTable.tsx:138 |
| `最初のページ` | apps/web/src/ui/DataTable.tsx:139 |
| `最後のページ` | apps/web/src/ui/DataTable.tsx:140 |
| `年` | apps/web/src/ui/DateField.tsx:153 |
| `月` | apps/web/src/ui/DateField.tsx:154 |
| `日` | apps/web/src/ui/DateField.tsx:155 |
| `カレンダーから選ぶ` | apps/web/src/ui/DateField.tsx:158 |
| `時刻を指定` | apps/web/src/ui/DateField.tsx:174 |
| `時刻` | apps/web/src/ui/DateField.tsx:181 |
| `時` | apps/web/src/ui/DateField.tsx:191,242 |
| `分` | apps/web/src/ui/DateField.tsx:192,243 |
| `時刻を選ぶ` | apps/web/src/ui/DateField.tsx:197,244 |
| `時刻（任意）` | apps/web/src/ui/DateField.tsx:209 |
| `日付と時刻を入力してください` | apps/web/src/ui/DateField.tsx:215 |
| `日付を選ぶと、その日の終わりまで` | apps/web/src/ui/DateField.tsx:217 |
| `日付だけでも、時刻を付けてもよい` | apps/web/src/ui/DateField.tsx:218 |
| `決定` | apps/web/src/ui/DateField.tsx:228,240 |
| `キャンセル` | apps/web/src/ui/DateField.tsx:229,241 |
| `前の月` | apps/web/src/ui/DateField.tsx:230 |
| `次の月` | apps/web/src/ui/DateField.tsx:231 |
| `前の年` | apps/web/src/ui/DateField.tsx:232 |
| `次の年` | apps/web/src/ui/DateField.tsx:233 |
| `時刻を入力` | apps/web/src/ui/DateField.tsx:245 |
| `入力方法を切り替える` | apps/web/src/ui/DateField.tsx:246 |
| `いいね` | apps/web/src/ui/Reactions.tsx:23 |
| `ありがとう` | apps/web/src/ui/Reactions.tsx:24 |
| `見ました` | apps/web/src/ui/Reactions.tsx:25 |
| `おめでとう` | apps/web/src/ui/Reactions.tsx:26 |
| `ひらめき` | apps/web/src/ui/Reactions.tsx:27 |
| `好き` | apps/web/src/ui/Reactions.tsx:28 |
| `リアクション` | apps/web/src/ui/Reactions.tsx:64 |
| `${r.emoji} ${…} ${r.count} 人${…}` | apps/web/src/ui/Reactions.tsx:74 |
| `（自分も）` | apps/web/src/ui/Reactions.tsx:74 |
| `（付けています）` | apps/web/src/ui/Reactions.tsx:117 |
| `画面を読み込めませんでした` | apps/web/src/ui/RouteError.tsx:16 |
| `通信が途切れたか、新しいバージョンが出ています。自動で開き直さないときは「再読み込み」を押してください` | apps/web/src/ui/RouteError.tsx:17 |
| `問題が起きました` | apps/web/src/ui/RouteError.tsx:21 |
| `再読み込み` | apps/web/src/ui/RouteError.tsx:26 |
| `${label}の選択済み` | apps/web/src/ui/UserPicker.tsx:119 |
| `${…} を外す` | apps/web/src/ui/UserPicker.tsx:129 |
| `名前・メール・グループで検索` | apps/web/src/ui/UserPicker.tsx:146 |
| `名前・メールで検索` | apps/web/src/ui/UserPicker.tsx:146 |
| `検索しています…` | apps/web/src/ui/UserPicker.tsx:173 |
| `該当するユーザーがいません` | apps/web/src/ui/UserPicker.tsx:174 |
| `候補を表示するには文字を入力` | apps/web/src/ui/UserPicker.tsx:174 |
| `グループ・${…}` | apps/web/src/ui/UserPicker.tsx:186 |
| `あと ${g.adds.length} 人` | apps/web/src/ui/UserPicker.tsx:188 |
| `${g.memberIds.length} 人` | apps/web/src/ui/UserPicker.tsx:189 |
| `${u.generation} 代` | apps/web/src/ui/UserPicker.tsx:196 |

## 通知

56 件（54 行）

| 文字列 | 場所 |
| --- | --- |
| `制作物が例外校了しました` | packages/application/src/usecases/approvals.ts:168 |
| `制作物が校了しました` | packages/application/src/usecases/approvals.ts:168 |
| `「${work.title}」${…}を${who}が${…}しました${…}${…}` | packages/application/src/usecases/approvals.ts:169 |
| `例外校了` | packages/application/src/usecases/approvals.ts:169 |
| `校了` | packages/application/src/usecases/approvals.ts:169 |
| `（理由: ${…}）` | packages/application/src/usecases/approvals.ts:170 |
| `校了が解除されました` | packages/application/src/usecases/approvals.ts:221 |
| `「${work.title}」を${who}が再開しました（理由: ${…}）` | packages/application/src/usecases/approvals.ts:222 |
| `自動校正が終わりました` | packages/application/src/usecases/autoProofread.ts:284 |
| `${…}: 表記のコメント ${total} 件。校正画面の「自動校正」で確認してください（自動では解決済みになりません）。` | packages/application/src/usecases/autoProofread.ts:285 |
| `専門確認を依頼されました` | packages/application/src/usecases/checks.ts:57 |
| `${who}から` | packages/application/src/usecases/checks.ts:58 |
| `専門確認が完了しました` | packages/application/src/usecases/checks.ts:117 |
| `${…}が「${check.label}」を完了しました` | packages/application/src/usecases/checks.ts:118 |
| `新しいコメント` | packages/application/src/usecases/comments.ts:198 |
| `コメントに返信がありました` | packages/application/src/usecases/comments.ts:310 |
| `メンションされました` | packages/application/src/usecases/comments.ts:534 |
| `コメントの採否が決まりました` | packages/application/src/usecases/comments.ts:594 |
| `${…}が「${label}」にしました${…}: ${…}` | packages/application/src/usecases/comments.ts:595 |
| `（理由: ${…}）` | packages/application/src/usecases/comments.ts:596 |
| `「${label}」にしました` | packages/application/src/usecases/comments.ts:598 |
| `コメントの対応担当になりました` | packages/application/src/usecases/comments.ts:641 |
| `${who}から` | packages/application/src/usecases/comments.ts:642 |
| `コメントが次版へ持ち越されました` | packages/application/src/usecases/comments.ts:964 |
| `表記ルールの提案が届きました` | packages/application/src/usecases/notation.ts:648 |
| `${…}カテゴリ ${input.categoryCode}「${…}」: ${…}` | packages/application/src/usecases/notation.ts:650 |
| `${who}から・` | packages/application/src/usecases/notation.ts:650 |
| `理由の記載なし` | packages/application/src/usecases/notation.ts:651 |
| `表記ルールの提案が承認されました` | packages/application/src/usecases/notation.ts:804 |
| `表記ルールの提案が却下されました` | packages/application/src/usecases/notation.ts:805 |
| `${name}さん` | packages/application/src/usecases/notifications.ts:51 |
| `閲覧できない制作物の通知です` | packages/application/src/usecases/notifications.ts:64 |
| `この制作物を見る権限がありません。必要ならシステム管理者に閲覧権限を依頼してください。` | packages/application/src/usecases/notifications.ts:65 |
| `削除されたコメントの通知です` | packages/application/src/usecases/notifications.ts:88 |
| `テスト通知` | packages/application/src/usecases/notifications.ts:216 |
| `通知の設定から送ったテストです。この通知が届いていれば、この経路は使えます。` | packages/application/src/usecases/notifications.ts:217 |
| `校正を割り当てられました` | packages/application/src/usecases/reviewers.ts:117 |
| `${…}。締切は ${…}。${…}` | packages/application/src/usecases/reviewers.ts:118 |
| `${who}から` | packages/application/src/usecases/reviewers.ts:118 |
| `見てほしい観点: ${…}` | packages/application/src/usecases/reviewers.ts:120 |
| `校正画面で内容を確認し、終わったら「校正を完了」を押してください。` | packages/application/src/usecases/reviewers.ts:121 |
| `校正の締切が近づいています` | packages/application/src/usecases/reviews.ts:87 |
| `${…}・締切は ${…}。それまでに校正画面で確認し、「校正を完了」を押してください。締切を過ぎるとコメントできません。` | packages/application/src/usecases/reviews.ts:88 |
| `新しい版が提出されました` | packages/application/src/usecases/submissions.ts:527 |
| `変更点の記載なし` | packages/application/src/usecases/submissions.ts:529 |
| `専門確認を依頼されました` | packages/application/src/usecases/submissions.ts:543 |
| `${who}から` | packages/application/src/usecases/submissions.ts:544 |
| `版が無効になりました` | packages/application/src/usecases/submissions.ts:593 |
| `${…}が無効にしました（理由: ${…}）` | packages/application/src/usecases/submissions.ts:594 |
| `新しい通知` | packages/domain/src/notification/message.ts:107,120 |
| `校正システムを開いて確認してください` | packages/domain/src/notification/message.ts:108 |
| `校正システム` | packages/domain/src/notification/message.ts:121,136 |
| `校正システムからの通知です。届け先と載せる内容は、アカウントメニューの「通知の設定」で変更できます。` | packages/domain/src/notification/message.ts:183 |
| `<${…}\|校正システムで開く>` | packages/domain/src/notification/message.ts:192 |

## エラー

241 件（239 行）

| 文字列 | 場所 |
| --- | --- |
| `最後のシステム管理者は外せません` | apps/convex/convex/admin.ts:16 |
| `代は 1〜999 の整数で入力してください` | apps/convex/convex/admin.ts:46 |
| `ユーザーが見つかりません` | apps/convex/convex/admin.ts:48 |
| `AI に送れるのは ${config.policy.maxChars} 文字までです（${text.length} 文字）` | apps/convex/convex/ai.ts:156 |
| `AI の利用上限に達しました。時間をおいて再試行してください` | apps/convex/convex/ai.ts:165 |
| `AI の処理を完了できませんでした` | apps/convex/convex/aiWorkflow.ts:109 |
| `処理を完了できませんでした` | apps/convex/convex/processing.ts:225 |
| `処理の期限が切れました` | apps/convex/convex/processing.ts:340 |
| `サインインしてください` | apps/web/src/lib/errors.ts:7 |
| `権限がないか、対象が見つかりません` | apps/web/src/lib/errors.ts:8 |
| `権限を変更できるのはシステム管理者だけです` | apps/web/src/lib/errors.ts:9 |
| `追加する人を確認してください。空の選択や、いない人は追加できません。` | apps/web/src/lib/errors.ts:10 |
| `校了・中止した制作物の校正者は変更できません。` | apps/web/src/lib/errors.ts:11 |
| `グループには権限を付けられません。個人を選択してください。` | apps/web/src/lib/errors.ts:12 |
| `この制作物は進行中ではありません` | apps/web/src/lib/errors.ts:13 |
| `この制作物は校了済みです。変更するには校了者が理由を書いて再開してください。` | apps/web/src/lib/errors.ts:15 |
| `この制作物は校了されていません` | apps/web/src/lib/errors.ts:16 |
| `通常版を提出した後は 0版（ラフ）を提出できません` | apps/web/src/lib/errors.ts:17 |
| `この版は校正中ではありません` | apps/web/src/lib/errors.ts:18 |
| `校正期日を過ぎています` | apps/web/src/lib/errors.ts:19 |
| `最新の版ではありません` | apps/web/src/lib/errors.ts:20 |
| `校正期日は今より後にしてください` | apps/web/src/lib/errors.ts:21 |
| `校正期日を入力してください` | apps/web/src/lib/errors.ts:22 |
| `緊急の校正期日は、通常の既定（3 日後）またはいま受付中の版の校正期日より前にしてください` | apps/web/src/lib/errors.ts:24 |
| `確認できていないファイルがあります。確認できなかったファイルをアップロードし直してから提出してください。` | apps/web/src/lib/errors.ts:26 |
| `ファイルか外部リンクを 1 件以上追加してください` | apps/web/src/lib/errors.ts:27 |
| `提出の必須項目が不足しています` | apps/web/src/lib/errors.ts:28 |
| `校正できるファイルがありません。Illustrator（.ai）と InDesign（.indd）は紙面に出せないことがあるので、書き出した PDF か画像も一緒に出してください。` | apps/web/src/lib/errors.ts:30 |
| `ファイルが大きすぎます。1 ファイルは 100 MB までです。書き出しの画質を下げるか、ファイルを分けて出してください。` | apps/web/src/lib/errors.ts:32 |
| `この提出の準備はもう確定したか、キャンセルされています` | apps/web/src/lib/errors.ts:33 |
| `この提出の準備は期限が切れました。もう一度提出し直してください。` | apps/web/src/lib/errors.ts:34 |
| `アップロードするファイルが見つかりません` | apps/web/src/lib/errors.ts:35 |
| `このファイルは今はアップロードできません` | apps/web/src/lib/errors.ts:36 |
| `アップロードを確認できませんでした。もう一度アップロードしてください。` | apps/web/src/lib/errors.ts:38 |
| `アップロードに時間がかかりすぎました。もう一度アップロードしてください。` | apps/web/src/lib/errors.ts:39 |
| `ファイルを受け付けられません。時間をおいてもう一度お試しください。` | apps/web/src/lib/errors.ts:40 |
| `準備している間に別の版が提出されました。最新の版を確認してから、もう一度提出し直してください。` | apps/web/src/lib/errors.ts:42 |
| `不採用・持ち越しには理由を書いてください` | apps/web/src/lib/errors.ts:43 |
| `このコメントの状態からは変更できません` | apps/web/src/lib/errors.ts:44 |
| `受付が終わった版には返信できません。制作者は採否だけ記録できます。` | apps/web/src/lib/errors.ts:45 |
| `SNS アカウントの内容を確認してください。ユーザー名は各サービスの規則に合わせ、アイコンは画像を選びます。` | apps/web/src/lib/errors.ts:47 |
| `SNS アカウントはこれ以上登録できません` | apps/web/src/lib/errors.ts:48 |
| `取り込めない行があります。確認の表で理由を見て、CSV を直してください。` | apps/web/src/lib/errors.ts:49 |
| `制作物の内容を確認してください。名称・区分・制作者・校了者は必須です。` | apps/web/src/lib/errors.ts:50 |
| `この SNS アカウントは制作物に割り当てられているため削除できません。先に割り当てを外してください。` | apps/web/src/lib/errors.ts:52 |
| `局・担当の内容を確認してください。名前は 40 文字まで、担当は局の下に作成します。使われている局・担当は種類を変更できません。` | apps/web/src/lib/errors.ts:54 |
| `同じ局の中に同じ名前があります。別の名前にしてください` | apps/web/src/lib/errors.ts:55 |
| `制作物が使っている、または担当がある局は削除できません` | apps/web/src/lib/errors.ts:56 |
| `選んだ局・担当が見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:57 |
| `グループの内容を確認してください。名前は 30 文字まで（「@」は使えません）、所属する人は 100 人までです。` | apps/web/src/lib/errors.ts:59 |
| `同じ名前のグループがあります。別の名前にしてください` | apps/web/src/lib/errors.ts:60 |
| `選んだグループが見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:61 |
| `一度にメンションできるのは 10 人までです` | apps/web/src/lib/errors.ts:62 |
| `本文が長すぎます。5000 文字までです` | apps/web/src/lib/errors.ts:63 |
| `本文の書式を読み取れませんでした。画面を更新してもう一度お試しください` | apps/web/src/lib/errors.ts:65 |
| `この制作物を見られない人はメンションできません` | apps/web/src/lib/errors.ts:66 |
| `コメントの位置を選び直してください。文章は 1 文字以上、引用は 200 文字までです。` | apps/web/src/lib/errors.ts:68 |
| `コメントの位置がこの版のファイルにありません` | apps/web/src/lib/errors.ts:69 |
| `校了できるのは、この制作物の校了者だけです` | apps/web/src/lib/errors.ts:70 |
| `この版の校了はすでに宣言しています。ほかの校了者が宣言すると校了になります` | apps/web/src/lib/errors.ts:72 |
| `校了できるのは最新の通常版だけです` | apps/web/src/lib/errors.ts:73 |
| `0版（ラフ）からは校了できません` | apps/web/src/lib/errors.ts:74 |
| `未対応のコメントが残っています。採否を決めるか、理由を書いて例外校了してください。` | apps/web/src/lib/errors.ts:76 |
| `制作者本人が校了するには、制作者・校了者以外の人（主管・校正者など）が、この版の独立確認をしておく必要があります` | apps/web/src/lib/errors.ts:78 |
| `制作者・校了者は独立確認をできません` | apps/web/src/lib/errors.ts:79 |
| `この制作物は独立確認なしで校了できます（独立確認は、制作者本人が校了するときだけ必要です）` | apps/web/src/lib/errors.ts:81 |
| `再開の理由を書いてください` | apps/web/src/lib/errors.ts:82 |
| `この制作物の状態からは変更できません` | apps/web/src/lib/errors.ts:83 |
| `コメントを訂正できるのは投稿した本人だけです` | apps/web/src/lib/errors.ts:84 |
| `コメントや返信を削除できるのは投稿した本人だけです` | apps/web/src/lib/errors.ts:85 |
| `このコメントは削除されています` | apps/web/src/lib/errors.ts:86 |
| `この返信は見つかりません。すでに削除されています。` | apps/web/src/lib/errors.ts:87 |
| `持ち越し先の版は校正を受け付けていません` | apps/web/src/lib/errors.ts:88 |
| `このコメントはもう次版へ持ち越されています` | apps/web/src/lib/errors.ts:89 |
| `同じ版へは持ち越せません` | apps/web/src/lib/errors.ts:90 |
| `このコメントは持ち越しの対象外です` | apps/web/src/lib/errors.ts:91 |
| `メッセージは採否の対象外です` | apps/web/src/lib/errors.ts:92 |
| `採否の決定後のコメント・自動校正のコメントは性質を変更できません` | apps/web/src/lib/errors.ts:93 |
| `無効化できるのは受付中の版だけです` | apps/web/src/lib/errors.ts:94 |
| `無効化の理由を書いてください` | apps/web/src/lib/errors.ts:95 |
| `専門確認が見つかりません` | apps/web/src/lib/errors.ts:96 |
| `この専門確認はもう完了しているか、免除されています` | apps/web/src/lib/errors.ts:97 |
| `この専門確認を完了できるのは担当者（または主管・校了者）だけです` | apps/web/src/lib/errors.ts:98 |
| `免除の理由を書いてください` | apps/web/src/lib/errors.ts:99 |
| `未完了の専門確認があります。確認を完了するか免除するか、理由を書いて例外校了してください。` | apps/web/src/lib/errors.ts:101 |
| `ほかの人が先に変更しました。画面を更新してから、もう一度お試しください。` | apps/web/src/lib/errors.ts:102 |
| `文章を保存できません。大きすぎるか、形式が壊れています。` | apps/web/src/lib/errors.ts:103 |
| `下書きが大きすぎて保存できません。文章と書式を合わせて約 900 KB までです。文章を分けるか、長い部分を減らしてください。` | apps/web/src/lib/errors.ts:105 |
| `投稿の内容と添付する画像が対応していません。画像をそろえ直してから提出してください。` | apps/web/src/lib/errors.ts:107 |
| `この制作物の下書きとは形式が違うため保存できません。制作物に合ったエディタで開いてください。` | apps/web/src/lib/errors.ts:109 |
| `ルールの内容を確認してください` | apps/web/src/lib/errors.ts:110 |
| `このカテゴリのルールを編集・承認する権限がありません` | apps/web/src/lib/errors.ts:111 |
| `カテゴリの設定を確認してください。存在しない継承元や、継承の循環があります。` | apps/web/src/lib/errors.ts:113 |
| `この提案はもう処理されています` | apps/web/src/lib/errors.ts:114 |
| `同じ操作はもう処理されています` | apps/web/src/lib/errors.ts:115 |
| `この端末への通知を設定できませんでした。ブラウザを更新してやり直してください。` | apps/web/src/lib/errors.ts:117 |
| `通知の設定を保存できませんでした。もう一度お試しください。` | apps/web/src/lib/errors.ts:118 |
| `テスト通知は 1 分に 1 回まで送れます` | apps/web/src/lib/errors.ts:119 |
| `ワークスペースの内容を確認してください。名前は 80 文字まで、team_id は T で始まる英数字です。` | apps/web/src/lib/errors.ts:121 |
| `同じ team_id のワークスペースはもう登録されています` | apps/web/src/lib/errors.ts:122 |
| `添付を確認してください。1 つのコメントに付けられるのは 10 件までです。` | apps/web/src/lib/errors.ts:123 |
| `この添付は見つかりません。` | apps/web/src/lib/errors.ts:124 |
| `まだ添付できないファイルがあります。アップロードが終わってから投稿してください。` | apps/web/src/lib/errors.ts:126 |
| `自動校正の再試行の回数が上限に達しました` | apps/web/src/lib/errors.ts:127 |
| `アバターの設定を保存できませんでした。選び直してからもう一度お試しください。` | apps/web/src/lib/errors.ts:128 |
| `操作を完了できませんでした。もう一度お試しください${…}。` | apps/web/src/lib/errors.ts:138 |
| `（コード: ${code}）` | apps/web/src/lib/errors.ts:138 |
| `校了者を決める権限がありません` | apps/web/src/lib/errors.ts:160 |
| `制作物を登録する権限がありません` | apps/web/src/lib/errors.ts:161 |
| `グループを管理する権限がありません` | apps/web/src/lib/errors.ts:162 |
| `${…} 件目を登録できません: ${why}` | apps/web/src/lib/errors.ts:176 |
| `この制作物には別の形式の下書きがあります。そのまま保存すると原稿が消えるため保存しませんでした。置き換える場合は、エディタの案内から明示的に置き換えてください。` | apps/web/src/lib/errors.ts:179 |
| `提出できません: ${first}。画像をそろえ直してから提出してください。` | apps/web/src/lib/errors.ts:182 |
| `一度にメンションできるグループは ${…} つまでです` | apps/web/src/lib/errors.ts:185 |
| `メンションしたグループが見つかりません。画面を更新してから選び直してください` | apps/web/src/lib/errors.ts:187 |
| `グループはこれ以上作成できません${…}` | apps/web/src/lib/errors.ts:189 |
| `（${d.max} まで）` | apps/web/src/lib/errors.ts:189,194,201 |
| `ワークスペースの名前を 80 文字までで入れてください` | apps/web/src/lib/errors.ts:191 |
| `team_id は T で始まる英数字です（例: T0123ABCD）` | apps/web/src/lib/errors.ts:192 |
| `ワークスペースはこれ以上登録できません${…}` | apps/web/src/lib/errors.ts:194 |
| `自動校正の再試行は ${d.max} 回までです` | apps/web/src/lib/errors.ts:197 |
| `Slack のメールアドレスの形が正しくありません` | apps/web/src/lib/errors.ts:199 |
| `局・担当はこれ以上登録できません${…}` | apps/web/src/lib/errors.ts:201 |
| `このコメントは今「${from}」なので、訂正できません` | apps/web/src/lib/errors.ts:204 |
| `このコメントは今「${from}」なので、「${to}」にはできません` | apps/web/src/lib/errors.ts:207 |
| `このコメントは今「${from}」なので、変更できません` | apps/web/src/lib/errors.ts:208 |
| `この制作物は今「${from}」なので、「${to}」にはできません` | apps/web/src/lib/errors.ts:214 |
| `この制作物は今「${from}」なので、変更できません` | apps/web/src/lib/errors.ts:215 |
| `ルールの内容を確認してください: ${…}` | apps/web/src/lib/errors.ts:219 |
| `名称` | apps/web/src/lib/errors.ts:229 |
| `区分` | apps/web/src/lib/errors.ts:230 |
| `制作者` | apps/web/src/lib/errors.ts:231 |
| `校了者` | apps/web/src/lib/errors.ts:232 |
| `校了とみなす人数` | apps/web/src/lib/errors.ts:233 |
| `主管・制作統括` | apps/web/src/lib/errors.ts:234 |
| `媒体` | apps/web/src/lib/errors.ts:235 |
| `制作担当` | apps/web/src/lib/errors.ts:236 |
| `${name}は ${…} つまでです。選び直してください（あとから変更できます）` | apps/web/src/lib/errors.ts:241 |
| `制作者を 1 人以上選択してください` | apps/web/src/lib/errors.ts:244 |
| `校了者を 1 人以上選択してください` | apps/web/src/lib/errors.ts:246 |
| `${name}を入力してください` | apps/web/src/lib/errors.ts:247 |
| `${name}は ${…} 文字までです` | apps/web/src/lib/errors.ts:248 |
| `決められた` | apps/web/src/lib/errors.ts:248 |
| `制作者は校了者にできません。校了者は制作者以外の人から選択してください` | apps/web/src/lib/errors.ts:250 |
| `${name}に空の値があります。選び直してください` | apps/web/src/lib/errors.ts:251 |
| `${name}に名簿にいない人が含まれています。一度サインインした人から選び直してください` | apps/web/src/lib/errors.ts:253 |
| `${name}の値が正しくありません` | apps/web/src/lib/errors.ts:254 |
| `${name}は 1 以上、校了者の人数（${…}）以下にしてください` | apps/web/src/lib/errors.ts:256 |
| `選んだ人数` | apps/web/src/lib/errors.ts:256 |
| `受付が終わったため検査しませんでした` | packages/application/src/usecases/autoProofread.ts:187 |
| `表記統一のカテゴリが選ばれていません` | packages/application/src/usecases/autoProofread.ts:191 |
| `長いため一部だけを検査しました` | packages/application/src/usecases/autoProofread.ts:273 |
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
| `見出し行（統一表記・誤表記 などの列名）が見つかりません` | packages/domain/src/notation/importer.ts:127 |
| `統一表記が空なので取り込みません（説明として残します）` | packages/domain/src/notation/importer.ts:163 |
| `正規表現を使えません（${c.reason}）: ${p}` | packages/domain/src/notation/importer.ts:173 |
| `rules 配列が見つかりません` | packages/domain/src/notation/importer.ts:257 |
| `統一表記が空なので取り込みません` | packages/domain/src/notation/importer.ts:270 |
| `ruleId が不正です` | packages/domain/src/notation/importer.ts:322 |
| `カテゴリが空です` | packages/domain/src/notation/importer.ts:323 |
| `統一表記が空です` | packages/domain/src/notation/importer.ts:324 |
| `誤表記か正規表現のどちらかが必要です` | packages/domain/src/notation/importer.ts:326 |
| `題名・説明が長すぎます` | packages/domain/src/notation/importer.ts:327 |
| `表記が多すぎます` | packages/domain/src/notation/importer.ts:328 |
| `正規表現: ${c.reason}` | packages/domain/src/notation/importer.ts:331 |
| `例外の正規表現が不正です: ${e.value}` | packages/domain/src/notation/importer.ts:339 |
| `言語が不正です` | packages/domain/src/notation/importer.ts:340 |
| `厳格さが不正です` | packages/domain/src/notation/importer.ts:341 |
| `空の正規表現` | packages/domain/src/notation/safeRegex.ts:28 |
| `長すぎる正規表現（${REGEX_MAX_LENGTH} 文字まで）` | packages/domain/src/notation/safeRegex.ts:30 |
| `使えないフラグ: ${flags}` | packages/domain/src/notation/safeRegex.ts:31 |
| `処理が極端に遅くなるおそれのある正規表現（入れ子の繰り返し）` | packages/domain/src/notation/safeRegex.ts:33 |
| `正規表現として読めない: ${…}` | packages/domain/src/notation/safeRegex.ts:46 |
| `空の文字列に一致する正規表現（a* や (?:) など）は使えません` | packages/domain/src/notation/safeRegex.ts:51 |
| `見出しの行が見つかりません。1 行目に「局」「担当」などの列名を書いてください` | packages/domain/src/org/team.ts:410 |
| `局がありません` | packages/domain/src/org/team.ts:430 |
| `局が ${bureaus.length} つ書かれています。担当が属する局は 1 つだけ書いてください` | packages/domain/src/org/team.ts:433 |
| `${label}の名前は ${TEAM_NAME_MAX} 文字までです` | packages/domain/src/org/team.ts:440 |
| `順「${orderText}」を整数として読めません` | packages/domain/src/org/team.ts:445 |
| `絵文字「${emoji}」が長すぎます` | packages/domain/src/org/team.ts:448 |
| `1 回に取り込めるのは ${TEAM_MAX} 行までです` | packages/domain/src/org/team.ts:463 |
| `取り込む行がありません` | packages/domain/src/org/team.ts:465 |
| `サイズ不一致: 申告 ${item.declaredSize} / 実体 ${meta.size}` | packages/domain/src/revision/UploadSession.ts:173 |
| `${…} では${…}から形式を選択してください（「${…}」は使えません）` | packages/domain/src/social/post.ts:162 |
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
| `「小ジャンル」（または「大ジャンル」「区分」）の列がありません` | packages/domain/src/work/bulkImport.ts:279 |
| `制作物名がありません` | packages/domain/src/work/bulkImport.ts:290 |
| `制作物名は ${WORK_TITLE_MAX} 文字までです（${title.length} 文字あります）` | packages/domain/src/work/bulkImport.ts:292 |
| `大ジャンル「${genreText}」が分かりません（${…}）` | packages/domain/src/work/bulkImport.ts:299 |
| `小ジャンル「${subText}」が分かりません` | packages/domain/src/work/bulkImport.ts:304 |
| `小ジャンル（または区分）がありません` | packages/domain/src/work/bulkImport.ts:310 |
| `区分は ${WORK_CATEGORY_MAX} 文字までです（${category.length} 文字あります）` | packages/domain/src/work/bulkImport.ts:312 |
| `年度「${yearText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:319 |
| `媒体「${mediaText}」が分かりません` | packages/domain/src/work/bulkImport.ts:329 |
| `媒体がありません（小ジャンルか媒体を書いてください）` | packages/domain/src/work/bulkImport.ts:332 |
| `制作者がありません` | packages/domain/src/work/bulkImport.ts:336 |
| `校了者がありません` | packages/domain/src/work/bulkImport.ts:338 |
| `校了とみなす人数「${quorumText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:342 |
| `校了とみなす人数は 1 以上、校了者の数（${approvers.length} 人）以下です` | packages/domain/src/work/bulkImport.ts:347 |
| `納期「${deadlineText}」を日付として読めません（例: 2026-11-14、2026年11月14日）` | packages/domain/src/work/bulkImport.ts:354 |
| `納期が過ぎています` | packages/domain/src/work/bulkImport.ts:356 |
| `入稿日・投稿日・印刷日「${publishText}」を日付として読めません` | packages/domain/src/work/bulkImport.ts:361 |
| `入稿の有無「${printerText}」が分かりません（Yes / No）` | packages/domain/src/work/bulkImport.ts:366 |
| `印刷する部数/枚数/個数「${quantityText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:371 |
| `制作日数「${daysText}」を数として読めません` | packages/domain/src/work/bulkImport.ts:374 |
| `サイズ・尺は ${WORK_SIZE_MAX} 文字までです` | packages/domain/src/work/bulkImport.ts:378 |
| `タグが多すぎるか、長すぎます（20 個・各 30 文字まで）` | packages/domain/src/work/bulkImport.ts:384 |
| `担当（主管担当）は 1 つだけ書いてください` | packages/domain/src/work/bulkImport.ts:388 |
| `制作担当は 1 つだけ書いてください（あとから変更できます）` | packages/domain/src/work/bulkImport.ts:393 |
| `制作担当は ${maxProduction} つまでです` | packages/domain/src/work/bulkImport.ts:394 |
| `1 回に取り込めるのは ${WORK_IMPORT_MAX_ROWS} 行までです（${rows.length} 行あります）。ファイルを分けてください` | packages/domain/src/work/bulkImport.ts:428 |
| `取り込む行がありません` | packages/domain/src/work/bulkImport.ts:430 |
| `校了者「${m.key}」は制作者でもあります。制作者は校了者にできません（別の人を校了者にしてください）` | packages/domain/src/work/bulkImport.ts:588 |
| `制作物 ID「${row.legacyId}」の制作物がすでにあります` | packages/domain/src/work/bulkImport.ts:605 |
| `制作物 ID「${row.legacyId}」が CSV の中で重なっています` | packages/domain/src/work/bulkImport.ts:607 |
| `${…}は本文と一致しています` | packages/domain/src/work/planInfo.ts:96 |
| `${…}「${registered}」が本文に見つかりません` | packages/domain/src/work/planInfo.ts:97 |

## 共通の表示名

226 件（211 行）

| 文字列 | 場所 |
| --- | --- |
| `（不明なユーザー）` | apps/convex/convex/lib/reactions.ts:12 |
| `（不明なユーザー）` | apps/convex/convex/lib/users.ts:29 |
| `システム` | apps/convex/convex/lib/users.ts:42,47 |
| `委員` | apps/convex/convex/presence.ts:51 |
| `（不明なユーザー）` | apps/convex/convex/works.ts:664,669,681 |
| `自動校正の未確認のコメント ${openBot} 件を残して校了${…}` | packages/application/src/usecases/approvals.ts:148 |
| `校了者` | packages/application/src/usecases/approvals.ts:163,214 |
| `確認済み` | packages/application/src/usecases/comments.ts:73 |
| `採用` | packages/application/src/usecases/comments.ts:74 |
| `不採用` | packages/application/src/usecases/comments.ts:75 |
| `次版へ持ち越し` | packages/application/src/usecases/comments.ts:76 |
| `反映済み` | packages/application/src/usecases/comments.ts:77 |
| `（添付ファイル ${count} 件）` | packages/application/src/usecases/comments.ts:100 |
| `${t.acceptingLabel}が受付中` | packages/application/src/usecases/dashboard.ts:601 |
| `カテゴリ ${draft.categoryCode} を編集する権限がありません` | packages/application/src/usecases/notation.ts:414 |
| `移動元のカテゴリを編集する権限がありません` | packages/application/src/usecases/notation.ts:430 |
| `取り込み` | packages/application/src/usecases/notation.ts:436 |
| `提案 ${p.id} を承認` | packages/application/src/usecases/notation.ts:779 |
| `制作物を登録・主管担当として管理できる（制作統括・主管担当）` | packages/domain/src/acl/OrgPermission.ts:32 |
| `版に校正者を割り当てられる（制作統括・主管担当）` | packages/domain/src/acl/OrgPermission.ts:36 |
| `校了者を決められる（制作物の登録と、校了者・校了とみなす人数の変更）` | packages/domain/src/acl/OrgPermission.ts:40 |
| `メンションと校正者の割り当てで使うグループを作る・変える・消す` | packages/domain/src/acl/OrgPermission.ts:44 |
| `(?:[ー!〜♪☆★♡♥。、.,]\uFE0F?\|${EMOJI})` | packages/domain/src/comment/nature.ts:75 |
| `(?:とても\|すごく\|本当に\|ほんとうに\|ほんとに\|めっちゃ\|大変\|たいへん)?` | packages/domain/src/comment/nature.ts:80 |
| `お(?:つかれ\|疲れ)(?:さま\|様)?(?:です\|でした)?` | packages/domain/src/comment/nature.ts:82 |
| `(?:ありがとう?\|有難う\|有り難う)(?:ござい(?:ます\|ました))?` | packages/domain/src/comment/nature.ts:83 |
| `(?:いい\|良い\|よい)(?:です)?ね` | packages/domain/src/comment/nature.ts:84 |
| `いい感じ(?:です)?ね?` | packages/domain/src/comment/nature.ts:85 |
| `(?:素敵\|すてき\|ステキ)(?:です)?ね?` | packages/domain/src/comment/nature.ts:86 |
| `最高(?:です)?ね?` | packages/domain/src/comment/nature.ts:87 |
| `文章` | packages/domain/src/document/DocumentDraft.ts:50 |
| `SNS 投稿` | packages/domain/src/document/DocumentDraft.ts:51 |
| `AI 校正は設定されていません（API キー未設定または無効）` | packages/domain/src/notation/aiAssist.ts:19 |
| `AI の候補` | packages/domain/src/notation/aiAssist.ts:55 |
| `自動校正` | packages/domain/src/notation/autoProofread.ts:20 |
| `【要確認】` | packages/domain/src/notation/autoProofread.ts:134 |
| `例外: ${f.exceptionNote}` | packages/domain/src/notation/autoProofread.ts:136 |
| `${lead}${head} ${reason}${ex} （表記ルール ${f.ruleId} 改訂 ${f.ruleRevision}）` | packages/domain/src/notation/autoProofread.ts:137 |
| `カテゴリ` | packages/domain/src/notation/importer.ts:352 |
| `項目名` | packages/domain/src/notation/importer.ts:353 |
| `統一表記` | packages/domain/src/notation/importer.ts:354 |
| `誤表記` | packages/domain/src/notation/importer.ts:355 |
| `正規表現` | packages/domain/src/notation/importer.ts:356 |
| `例外` | packages/domain/src/notation/importer.ts:357 |
| `備考` | packages/domain/src/notation/importer.ts:358 |
| `英語表記` | packages/domain/src/notation/importer.ts:359 |
| `中国語表記` | packages/domain/src/notation/importer.ts:360 |
| `年度` | packages/domain/src/notation/importer.ts:361 |
| `厳格さ` | packages/domain/src/notation/importer.ts:362 |
| `有効` | packages/domain/src/notation/importer.ts:363,386 |
| `必須` | packages/domain/src/notation/importer.ts:366 |
| `推奨` | packages/domain/src/notation/importer.ts:367 |
| `要確認` | packages/domain/src/notation/importer.ts:368 |
| `無効` | packages/domain/src/notation/importer.ts:386 |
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
| `局` | packages/domain/src/org/team.ts:436 |
| `担当` | packages/domain/src/org/team.ts:437 |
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
| `0版（ラフ）` | packages/domain/src/revision/Revision.ts:237 |
| `0版（ラフ・${…}回目）` | packages/domain/src/revision/Revision.ts:237 |
| `第${revision.sequence}版` | packages/domain/src/revision/Revision.ts:238 |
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
| `フレーム: ${…}` | packages/domain/src/web/figma.ts:130 |
| `幅 ${w}px` | packages/domain/src/web/webProof.ts:118 |
| `制作物名` | packages/domain/src/work/bulkImport.ts:59 |
| `制作物 ID` | packages/domain/src/work/bulkImport.ts:65 |
| `大ジャンル` | packages/domain/src/work/bulkImport.ts:71 |
| `小ジャンル` | packages/domain/src/work/bulkImport.ts:75 |
| `区分` | packages/domain/src/work/bulkImport.ts:76 |
| `媒体` | packages/domain/src/work/bulkImport.ts:77 |
| `目的・用途` | packages/domain/src/work/bulkImport.ts:80 |
| `担当` | packages/domain/src/work/bulkImport.ts:86 |
| `制作担当` | packages/domain/src/work/bulkImport.ts:92,596 |
| `関係担当` | packages/domain/src/work/bulkImport.ts:98,597 |
| `制作者` | packages/domain/src/work/bulkImport.ts:102,574 |
| `関係者` | packages/domain/src/work/bulkImport.ts:103,576 |
| `主管` | packages/domain/src/work/bulkImport.ts:104,575 |
| `校了者` | packages/domain/src/work/bulkImport.ts:107,577 |
| `校了とみなす人数` | packages/domain/src/work/bulkImport.ts:113 |
| `納期` | packages/domain/src/work/bulkImport.ts:117 |
| `入稿日・投稿日・印刷日` | packages/domain/src/work/bulkImport.ts:120 |
| `入稿の有無` | packages/domain/src/work/bulkImport.ts:126 |
| `印刷する部数/枚数/個数` | packages/domain/src/work/bulkImport.ts:132 |
| `サイズ・尺` | packages/domain/src/work/bulkImport.ts:138 |
| `制作日数` | packages/domain/src/work/bulkImport.ts:144 |
| `タグ` | packages/domain/src/work/bulkImport.ts:148 |
| `表記カテゴリ` | packages/domain/src/work/bulkImport.ts:151 |
| `年度` | packages/domain/src/work/bulkImport.ts:155 |
| `見出しの行が見つかりません。1 行目に「制作物名」などの列名を書いてください（雛形を書き出せます）` | packages/domain/src/work/bulkImport.ts:267 |
| `必須の列がありません: ${…}` | packages/domain/src/work/bulkImport.ts:272 |
| `${label}「${m.key}」に当たる人が ${m.candidates.length} 人います。メールアドレスで書いてください` | packages/domain/src/work/bulkImport.ts:535 |
| `${label}「${m.key}」が見つかりません（一度サインインした人だけ指定できます）` | packages/domain/src/work/bulkImport.ts:536 |
| `${label}「${m.key}」に当たる担当が ${…} つあります。「局 › 担当」の形で書いてください` | packages/domain/src/work/bulkImport.ts:542 |
| `${label}「${m.key}」が見つかりません（管理画面の組織に登録した局・担当を「局 › 担当」の形で書いてください）` | packages/domain/src/work/bulkImport.ts:543 |
| `担当（主管担当）` | packages/domain/src/work/bulkImport.ts:592 |
| `グラフィック` | packages/domain/src/work/metadata.ts:16 |
| `映像` | packages/domain/src/work/metadata.ts:18,70 |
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
| `スライド` | packages/domain/src/work/metadata.ts:63 |
| `立体装飾物` | packages/domain/src/work/metadata.ts:64 |
| `印刷物（大判印刷物）` | packages/domain/src/work/metadata.ts:65 |
| `印刷物（装飾物）` | packages/domain/src/work/metadata.ts:66 |
| `グッズ` | packages/domain/src/work/metadata.ts:67 |
| `リソース・アイコン` | packages/domain/src/work/metadata.ts:68 |
| `その他グラフィック` | packages/domain/src/work/metadata.ts:69 |
| `広報文` | packages/domain/src/work/metadata.ts:71 |
| `企画詳細文` | packages/domain/src/work/metadata.ts:72 |
| `web原稿` | packages/domain/src/work/metadata.ts:73 |
| `フォーム` | packages/domain/src/work/metadata.ts:74 |
| `その他文章` | packages/domain/src/work/metadata.ts:75 |
| `webデザイン` | packages/domain/src/work/metadata.ts:76 |
| `委員会システム画面` | packages/domain/src/work/metadata.ts:77 |
| `マスター` | packages/domain/src/work/metadata.ts:157 |
| `流し込み` | packages/domain/src/work/metadata.ts:158 |
| `公式パンフ` | packages/domain/src/work/metadata.ts:159 |
| `1次公開` | packages/domain/src/work/metadata.ts:160 |
| `2次公開` | packages/domain/src/work/metadata.ts:161 |
| `art_好きあつめ` | packages/domain/src/work/metadata.ts:162 |
| `art_屋内` | packages/domain/src/work/metadata.ts:163 |
| `写真の使用` | packages/domain/src/work/metadata.ts:219 |
| `めいの使用` | packages/domain/src/work/metadata.ts:220 |
| `デザイン指針外の色の使用` | packages/domain/src/work/metadata.ts:221 |
| `テーマフォントを使用しているか` | packages/domain/src/work/metadata.ts:239 |
| `サイズ、位置、色のバランスなどは適切ですか？` | packages/domain/src/work/metadata.ts:240 |
| `個人ではなく委員会のアウトプットであることは意識できていますか？` | packages/domain/src/work/metadata.ts:243 |
| `制作方針と校正者に求めていること（迷っている点や特にこだわっている部分など）がわかるようにコメントしていますか？` | packages/domain/src/work/metadata.ts:248 |
| `（文章制作物のみ）表記統一システムを通し、表記統一と異なる表記は適宜修正していますか？` | packages/domain/src/work/metadata.ts:252 |
| `企画名` | packages/domain/src/work/planInfo.ts:19 |
| `企画番号` | packages/domain/src/work/planInfo.ts:20 |
| `開催場所` | packages/domain/src/work/planInfo.ts:21 |
| `開催日時` | packages/domain/src/work/planInfo.ts:22 |
| `下書き` | packages/domain/src/work/workStats.ts:136 |
| `進行中` | packages/domain/src/work/workStats.ts:137 |
| `保留` | packages/domain/src/work/workStats.ts:138 |
| `校了` | packages/domain/src/work/workStats.ts:139 |
| `中止` | packages/domain/src/work/workStats.ts:140 |
| `制作物ID` | packages/domain/src/work/workStats.ts:144 |
| `制作物名` | packages/domain/src/work/workStats.ts:145 |
| `主管担当` | packages/domain/src/work/workStats.ts:146 |
| `制作担当` | packages/domain/src/work/workStats.ts:147 |
| `状態` | packages/domain/src/work/workStats.ts:148 |
| `版の数` | packages/domain/src/work/workStats.ts:149 |
| `初回提出日` | packages/domain/src/work/workStats.ts:150 |
| `校了日` | packages/domain/src/work/workStats.ts:151 |
| `校了までの日数` | packages/domain/src/work/workStats.ts:152 |
| `コメント数` | packages/domain/src/work/workStats.ts:153 |
| `版ごとのコメント数` | packages/domain/src/work/workStats.ts:154 |
| `不採用` | packages/domain/src/work/workStats.ts:155 |
| `持ち越し` | packages/domain/src/work/workStats.ts:156 |
| `不採用・持ち越しの理由` | packages/domain/src/work/workStats.ts:157 |

