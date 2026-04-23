# Spanish Study

> DELE（スペイン語検定）対策とスペイン語語彙学習のWebアプリケーション

## Features

- DELE対策クイズ -- A1からB2までのレベル別問題
- 語彙学習 -- 300語のフラッシュカード形式
- 学習進捗管理 -- localStorageによる解答履歴の記録
- ダークテーマUI -- 赤系アクセントのダークスキーム

## Contents

### Quiz（DELE対策）
- 240問
- レベル一覧（問題数）:
  - A1 入門: 60
  - A2 基礎: 60
  - B1 中級: 60
  - B2 上級: 60
- クイズモード: レベル選択、ランダム出題、解説表示

### Vocabulary（語彙学習）
- 300問
- フラッシュカード形式での学習

### Progress（進捗管理）
- 解答履歴と正答率の確認

## Tech Stack

- React 19 + TypeScript
- Vite（ビルドツール）
- Tailwind CSS（スタイリング）
- localStorage（進捗データ永続化）

## Usage

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:5173` にアクセス。

## Deployment

```bash
npm run build
```

`dist/` ディレクトリを任意の静的ホスティングサービスにデプロイ。

## License: MIT
