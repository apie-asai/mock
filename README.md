# Princeton Mock - PDF Viewer Application

Princeton Mockプロジェクト用のPDFビューアアプリケーションです。React Router v7とPDF.jsを使用して構築されています。

## 🚀 新しい開発者向けクイックスタート

**初回セットアップ**

```bash
npm run start:local
```

このコマンドで以下が自動実行されます：

- 依存関係のインストール
- 開発サーバーの起動

サーバーが起動したら `http://localhost:5173` でアプリケーションにアクセスできます。

## 📋 前提条件

- Node.js (推奨: v18以上)
- npm

## ✨ 機能

- 📄 PDFファイルの表示・閲覧
- 🔍 PDFテキストの選択・コピー機能
- 📱 レスポンシブ対応（画面サイズに自動調整）
- ⚡️ Hot Module Replacement (HMR)
- 🔒 TypeScript対応
- 🎨 Tailwind CSS

## 🛠️ 開発コマンド

### 通常の開発作業

```bash
# 開発サーバー起動（依存関係が既にインストール済みの場合）
npm run dev

# 型チェック
npm run typecheck

# 本番用ビルド
npm run build

# 本番サーバー起動
npm start
```

### 初回セットアップ（新規開発者向け）

```bash
# ワンコマンドセットアップ
npm run start:local
```

## 📁 プロジェクト構成

```
princeton_mock/
├── app/
│   ├── pdf-viewer/         # PDFビューアコンポーネント
│   ├── routes/             # ページルート
│   └── components/         # 共通コンポーネント
├── public/
│   └── sample.pdf         # サンプルPDFファイル
└── package.json
```

## 📖 使用技術

- **React Router v7** - フルスタックReactフレームワーク
- **PDF.js** - PDFレンダリング
- **TypeScript** - 型安全性
- **Tailwind CSS** - スタイリング
- **Vite** - ビルドツール

## 🔧 トラブルシューティング

### ポートが使用中の場合

開発サーバーが起動しない場合は、ポート5173が他のプロセスで使用されている可能性があります。

### PDFが表示されない場合

ブラウザのコンソールでエラーを確認してください。PDF.jsのワーカーファイルの読み込みに問題がある可能性があります。

## 🤝 開発への参加

1. このリポジトリをクローン
2. `npm run start:local` を実行
3. 開発開始！

---

Built with ❤️ using React Router v7 and PDF.js.
