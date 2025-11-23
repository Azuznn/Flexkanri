# LINE Bot 自動集計システム

LINEグループのメッセージから特定キーワードを抽出し、Google スプレッドシートに自動記録するシステムです。

## 機能

- LINEグループのメッセージを自動監視
- 特定キーワード(「参加」「不参加」「出席」「欠席」)を自動抽出
- ユーザー名、タイムスタンプ、キーワードをスプレッドシートに記録
- Vercel で無料ホスティング

## セットアップ手順

### 1. LINE Messaging API の設定

1. [LINE Developers Console](https://developers.line.biz/console/) にアクセス
2. 新しいプロバイダーを作成(既存のものを使用してもOK)
3. 「Messaging API」チャネルを作成
4. 以下の情報を控える:
   - **Channel Secret** (Basic settings タブ)
   - **Channel Access Token** (Messaging API タブで発行)

### 2. Google スプレッドシートと GAS の設定

1. 新しい Google スプレッドシートを作成
2. 「拡張機能」→「Apps Script」を開く
3. `gas/Code.gs` の内容をコピー&ペースト
4. 「デプロイ」→「新しいデプロイ」を選択
5. 種類: 「ウェブアプリ」を選択
6. 設定:
   - 次のユーザーとして実行: 自分
   - アクセスできるユーザー: 全員
7. 「デプロイ」をクリックし、**ウェブアプリのURL**を控える

### 3. Vercel へのデプロイ

1. [Vercel](https://vercel.com) にサインアップ/ログイン
2. このプロジェクトをGitHubにプッシュ (または ZIP でアップロード)
3. Vercel で「New Project」→プロジェクトをインポート
4. 環境変数を設定:
   ```
   LINE_CHANNEL_SECRET=<LINE Channel Secret>
   LINE_CHANNEL_ACCESS_TOKEN=<LINE Channel Access Token>
   GAS_ENDPOINT=<GAS ウェブアプリURL>
   ```
5. デプロイ完了後、Vercel の URL を控える (例: `https://your-app.vercel.app`)

### 4. LINE Webhook の設定

1. LINE Developers Console に戻る
2. Messaging API タブを開く
3. Webhook URL を設定:
   ```
   https://your-app.vercel.app/api/webhook
   ```
4. 「Webhookの利用」を ON にする
5. 「検証」ボタンでテスト (成功すればOK)

### 5. LINEグループに追加

1. LINE Developers Console の Messaging API タブで QR コードを取得
2. LINEアプリでQRコードを読み取り、ボットを友だち追加
3. ボットをグループに招待

## 設定のカスタマイズ

### キーワードの変更

`app/api/webhook/route.ts` の以下の部分を編集:

```typescript
const KEYWORDS = ['参加', '不参加', '出席', '欠席'];
```

### スプレッドシートの列の変更

`gas/Code.gs` の以下の部分を編集:

```javascript
sheet.appendRow(['日時', 'ユーザー名', 'キーワード', 'メッセージ']);
```

## テスト方法

1. LINEグループで「参加します」などのキーワードを含むメッセージを送信
2. Google スプレッドシートに記録されるか確認

## トラブルシューティング

### Webhook が動作しない

- Vercel の環境変数が正しく設定されているか確認
- LINE Developers Console で Webhook が ON になっているか確認
- Vercel のログで エラーを確認

### スプレッドシートに記録されない

- GAS のウェブアプリURLが正しいか確認
- GAS のアクセス権限が「全員」になっているか確認
- GAS の実行ログでエラーを確認

## 開発

ローカルで開発する場合:

```bash
npm install
npm run dev
```

ngrok などを使ってローカルサーバーを公開し、LINE Webhook に設定することでテスト可能です。

## ライセンス

MIT
