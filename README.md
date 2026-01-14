# TypeScript Workflow Test

ClaudeCodePluginのスキルを参照してワークフローをテストするTypeScriptプロジェクト

## 概要

このプロジェクトは、ClaudeCodePluginリポジトリで定義されたスキルを参照し、
以下の動作を検証します：

- ✅ スキルの読み込みと実行
- ✅ CI/CD統合（GitHub Actions）
- ✅ TypeScriptプロジェクトでの動作確認

## セットアップ

```bash
# 依存関係のインストール
bun install

# 開発サーバー起動
bun run dev

# テスト実行
bun test

# 型チェック
bun run type-check

# フォーマットチェック
bun run format:check

# フォーマット実行
bun run format
```

## Claude AI 統合機能

このプロジェクトには、Claude APIを使用した自動化機能が含まれています。

### 環境変数の設定

`.env` ファイルを作成してAPIキーを設定：

```bash
ANTHROPIC_API_KEY=your_api_key_here
```

### Claude コマンド

```bash
# コード分析（バグ検出・改善提案）
bun run claude:analyze

# コミットメッセージ生成（git add後に実行）
bun run claude:commit

# スキル実行
bun run claude:skill example-test
bun run claude:skill validation-check
```

## Claude Code スキルの使用

このプロジェクトは `.claude/config.yaml` で ClaudeCodePlugin のスキルを参照しています。

### 利用可能なスキル

- `/example-test` - テスト実行スキル
- `/validation-check` - バリデーションチェックスキル

### 使用例

Claude Code CLI で以下のようにスキルを実行できます：

```
> /example-test
> /validation-check
```

## プロジェクト構成

```
typescript-workflow-test/
├── .claude/
│   └── config.yaml          # Claude Code設定（スキル参照含む）
├── index.ts                 # メインコード
├── index.test.ts            # テストコード
├── package.json             # パッケージ設定
├── tsconfig.json            # TypeScript設定
├── .prettierrc.json         # Prettier設定
└── README.md                # このファイル
```

## CI/CD

GitHub Actions で以下のワークフローが自動実行されます：

### 1. テスト & バリデーション (`test.yml`)
- テスト実行
- 型チェック
- フォーマットチェック

### 2. Claude コード分析 (`claude-analyze.yml`)
- **トリガー**: Pull Request
- **処理内容**:
  - コードの品質分析
  - バグ検出
  - validation-checkスキル実行
- **必要な設定**: GitHub Secrets に `ANTHROPIC_API_KEY` を追加

### 3. コミットメッセージ生成 (`claude-commit-message.yml`)
- **トリガー**: 手動実行（workflow_dispatch）
- **処理内容**: Git diffからコミットメッセージを生成

### GitHub Secrets の設定

リポジトリの Settings > Secrets and variables > Actions で以下を追加：

- `ANTHROPIC_API_KEY`: Anthropic APIキー（https://console.anthropic.com/ で取得）

## ライセンス

MIT
