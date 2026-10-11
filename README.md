# Air Monitor Web

Cloudflare の [Vite + React + Hono テンプレート](https://github.com/cloudflare/templates/tree/main/vite-react-template)を使ったフロントエンドの初期構成です。静的な React アプリと `/api/` の Hono API を Cloudflare Workers に配信します。

公開 URL: https://airmonitor-web.mkiin.workers.dev

## 開発

Node.js 24 と pnpm 12.3.4 を使用します。

```sh
pnpm install
pnpm dev
```

## 検証

```sh
pnpm run format:check
pnpm run lint
pnpm test
pnpm run build
```

`lint` は Oxlint と `oxlint-tsgolint` で型認識ルールと TypeScript の型エラーを検査します。フォーマットには Oxfmt と `ultracite/oxfmt` の設定を使用します。

## D1

Cloudflare D1 の `airmonitor-web` データベースを Worker に `DB` としてバインドしています。Worker からは `env.DB`、Hono のハンドラーからは `c.env.DB` でアクセスできます。ローカル開発では Wrangler がローカルの D1 を使用します。

`worker-configuration.d.ts` はバインド型だけを Wrangler で生成したファイルです。ランタイム型は `@cloudflare/workers-types` を参照するため、大きなランタイム型定義をリポジトリに保存する必要はありません。`wrangler.json` のバインドを変更したら `pnpm run cf-typegen` を実行してください。

ローカルおよび本番 D1 のマイグレーションは、それぞれ次のコマンドで適用します。

```sh
pnpm run db:migrate
pnpm run db:migrate:production
```

画面表示用のローカルデータはマイグレーションに含めていません。開発時には次のコマンドで直近約90日分のサンプル測定値をローカル D1 に投入できます。同じ日の再実行では同じ時刻のデータを追加しません。本番 D1 には投入されません。

```sh
pnpm run db:migrate
pnpm run db:seed
```

`/api/*` はリクエスト先と同じ Origin のブラウザー呼び出しだけを許可します。CORS は認証ではないため、公開 API にデータ操作を追加する場合は別途認証を実装してください。

## デプロイ

ローカルでは `pnpm exec wrangler login` の後に以下を実行します。

```sh
pnpm run build
pnpm run deploy
```

GitHub Actions は `main` への push でフォーマット、型チェック込み lint、テスト、ビルドを順に実行し、成功時だけ Cloudflare Workers にデプロイします。リポジトリ Secrets に `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を設定してください。API トークンには対象アカウントの Workers 編集権限が必要です。
