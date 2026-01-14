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

GitHub Actions でテストとバリデーションを自動実行します。
詳細は `.github/workflows/test.yml` を参照してください。

## ライセンス

MIT
