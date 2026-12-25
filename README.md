# JC POS（Jimo Cafe POS アプリ版）

Jimo Cafe の注文・会計POSのアプリ版（PWA・オフライン対応）。
公開URL：[https://jimocre2017-cmd.github.io/jcpos/](https://jimocre2017-cmd.github.io/jcpos/)

- サーバー：Google Apps Script（JC_POSシステムのアプリ専用デプロイ）
- 端末の登録・停止は `setup.html`（オーナー／管理者のGoogleログイン）で行う。登録コードは10分・1回だけ有効
- 画面を更新したら `sw.js` の `VERSION` を上げる（例：jcpos-v2 → jcpos-v3）。端末は起動時・画面に戻った時・15分ごとに確認し、操作が空いたタイミングで自動更新する（再インストール不要）
