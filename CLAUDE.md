# MF100 校正システム

- 業務規則は `packages/domain` に書き、`packages/application` のユースケースから使う。Convex 関数（`apps/convex`）は認証・入出力・保存の変換だけにする。
- 制度の承認待ちの事項（D2/D3 など）は `ApprovalPolicy` などのポリシー値で切り替え、コードで決め打ちしない。
- テストは振る舞いを確かめる。業務規則は domain / application の単体で確かめ、画面の操作でしか確かめられない流れだけを `apps/web/e2e/specs` に書く。表示の文言は確かめない。
- PR は `develop` へ出す（`main` への merge は本番デプロイになる）。課金・過去データの移行・実データの外部送信は、明示の承認があるまでしない。
