# セットアップクイックガイド

## 必要なもの

- LINE Developers アカウント
- Google アカウント
- Vercel アカウント (無料)
- GitHub アカウント (推奨)

## セットアップの流れ

```
1. LINE Bot 作成 (5分)
   ↓
2. Google スプレッドシート + GAS 設定 (5分)
   ↓
3. .env ファイル作成 (1分)
   ↓
4. Vercel にデプロイ (5分)
   ↓
5. LINE Webhook 設定 (2分)
   ↓
6. テスト (1分)
```

## 1. LINE Bot 作成

1. https://developers.line.biz/console/ にアクセス
2. 「Create a new provider」または既存のプロバイダーを選択
3. 「Create a Messaging API channel」をクリック
4. チャネル情報を入力して作成
5. **Channel Secret** をコピー (Basic settings タブ)
6. **Channel access token** を発行してコピー (Messaging API タブ)

## 2. Google スプレッドシート + GAS

1. 新しいスプレッドシートを作成: https://sheets.google.com
2. 「拡張機能」→「Apps Script」
3. `gas/Code.gs` の内容を全てコピー&ペースト
4. 保存アイコンをクリック
5. 「デプロイ」→「新しいデプロイ」
6. 歯車アイコン → 「ウェブアプリ」を選択
7. 設定:
   - 次のユーザーとして実行: **自分**
   - アクセスできるユーザー: **全員**
8. 「デプロイ」→ **ウェブアプリのURL** をコピー

## 3. .env ファイル作成

プロジェクトルートに `.env.local` ファイルを作成:

```env
LINE_CHANNEL_SECRET=あなたのChannel Secret
LINE_CHANNEL_ACCESS_TOKEN=あなたのChannel Access Token
GAS_ENDPOINT=あなたのGASウェブアプリURL
```

## 4. Vercel にデプロイ

### 方法A: GitHub 経由 (推奨)

```bash
# Git リポジトリ初期化
git init
git add .
git commit -m "Initial commit"

# GitHub にプッシュ
# (事前に GitHub でリポジトリを作成しておく)
git remote add origin https://github.com/あなたのユーザー名/リポジトリ名.git
git push -u origin main
```

Vercel で:
1. https://vercel.com にログイン
2. 「Add New」→「Project」
3. GitHub リポジトリをインポート
4. Environment Variables に上記の3つを設定
5. 「Deploy」

### 方法B: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel

# 環境変数を設定
vercel env add LINE_CHANNEL_SECRET
vercel env add LINE_CHANNEL_ACCESS_TOKEN
vercel env add GAS_ENDPOINT

# デプロイ
vercel --prod
```

## 5. LINE Webhook 設定

1. LINE Developers Console に戻る
2. Messaging API タブ
3. Webhook settings:
   - Webhook URL: `https://あなたのVercelドメイン.vercel.app/api/webhook`
   - Use webhook: **ON**
4. 「Verify」ボタンでテスト → **Success** が表示されればOK
5. Auto-reply messages: **OFF** (推奨)
6. Greeting messages: **OFF** (推奨)

## 6. テスト

1. LINE Developers Console で QR コードをスキャン
2. ボットを友だち追加
3. 「参加します」とメッセージを送信
4. Google スプレッドシートに記録されるか確認

**成功した場合:**
- スプレッドシートに新しい行が追加される
- 日時、ユーザー名、「参加」、「参加します」が記録される

## トラブルシューティング

### Webhook が Success にならない

- Vercel のデプロイが完了しているか確認
- URL が正しいか確認 (末尾に `/api/webhook` が必要)
- 環境変数が設定されているか確認

### メッセージが記録されない

1. Vercel のログを確認:
   ```bash
   vercel logs
   ```

2. GAS のログを確認:
   - Apps Script エディタ → 「実行数」タブ

3. キーワードが含まれているか確認:
   - デフォルト: 「参加」「不参加」「出席」「欠席」

## カスタマイズ

### キーワードを追加/変更

`app/api/webhook/route.ts`:
```typescript
const KEYWORDS = ['参加', '不参加', '出席', '欠席', '遅刻'];
```

### スプレッドシートの列を変更

`gas/Code.gs`:
```javascript
sheet.appendRow([
  formattedTime,
  data.userName,
  keywords,
  data.message,
  '追加の列'  // ← 新しい列を追加
]);
```

## サポート

問題が発生した場合は、README.md の「トラブルシューティング」セクションを参照してください。
