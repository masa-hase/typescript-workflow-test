#!/usr/bin/env bun
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

import { ClaudeClient } from './claude-client.ts';

const EXCLUDED_DIRECTORIES = new Set(['node_modules', '.git', 'scripts']);
const SEPARATOR = '\u2500'.repeat(80);

function buildAnalysisPrompt(file: string, code: string): string {
  return `
あなたはコードレビューの専門家です。以下のTypeScriptコードを分析し、以下の観点でフィードバックを提供してください：

1. **潜在的なバグ**: 実行時エラーやロジックの問題
2. **セキュリティ上の懸念**: 脆弱性や危険な実装
3. **パフォーマンスの問題**: 非効率な処理
4. **コード品質**: 可読性、保守性の改善点
5. **ベストプラクティス違反**: TypeScript/Node.jsの推奨パターンからの逸脱

【ファイル名】: ${file}

【コード】:
\`\`\`typescript
${code}
\`\`\`

**出力形式**:
- 問題がない場合: "問題は見つかりませんでした"
- 問題がある場合: 各問題を箇条書きで、重要度（高/中/低）を付けて記載
`;
}

function isExcludedEntry(entry: string): boolean {
  return EXCLUDED_DIRECTORIES.has(entry) || entry.startsWith('.');
}

function isTargetFile(entry: string): boolean {
  return entry.endsWith('.ts') && !entry.endsWith('.test.ts');
}

function collectTypeScriptFiles(dir: string, files: string[] = []): string[] {
  const entries = readdirSync(dir);

  for (const entry of entries) {
    if (isExcludedEntry(entry)) {
      continue;
    }

    const path = join(dir, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      collectTypeScriptFiles(path, files);
    } else if (isTargetFile(entry)) {
      files.push(path);
    }
  }

  return files;
}

async function analyzeCode(): Promise<void> {
  const client = new ClaudeClient();
  const tsFiles = collectTypeScriptFiles('.');

  console.log('Analyzing code with Claude...\n');

  for (const file of tsFiles) {
    const code = readFileSync(file, 'utf-8');
    const prompt = buildAnalysisPrompt(file, code);
    const analysis = await client.sendMessage(prompt, { temperature: 0.3 });

    console.log(`[${file}]\n`);
    console.log(analysis);
    console.log('\n' + SEPARATOR + '\n');
  }
}

analyzeCode().catch((error: Error) => {
  console.error('Error:', error.message);
  process.exit(1);
});
