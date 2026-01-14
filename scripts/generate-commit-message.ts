#!/usr/bin/env bun
import { execSync } from 'child_process';

import { ClaudeClient } from './claude-client.ts';
import { handleError, SEPARATOR } from './utils.ts';

const COMMIT_TEMPERATURE = 0.5;
const CODE_BLOCK_START = /^```[\w]*\n/;
const CODE_BLOCK_END = /\n```$/;

function getStagedDiff(): string | null {
  try {
    const diff = execSync('git diff --staged', { encoding: 'utf-8' });
    return diff.trim() || null;
  } catch {
    return null;
  }
}

function stripCodeBlock(message: string): string {
  return message
    .replace(CODE_BLOCK_START, '')
    .replace(CODE_BLOCK_END, '')
    .trim();
}

function extractFirstLine(message: string): string {
  return message.split('\n')[0] ?? '';
}

function buildCommitPrompt(diff: string): string {
  return `
あなたはGitコミットメッセージの生成専門家です。以下のgit diffから、適切なコミットメッセージを生成してください。

【要件】:
1. Conventional Commits形式に従う（type: description）
2. typeは以下から選択: feat, fix, refactor, docs, style, test, chore
3. 簡潔で明確な説明（50文字以内）
4. 必要に応じて詳細な説明を追加（空行の後に箇条書き）

【git diff】:
\`\`\`diff
${diff}
\`\`\`

**出力形式** (そのままコミットメッセージとして使用できる形式):
\`\`\`
<type>: <簡潔な説明>

<詳細な説明（必要に応じて）>
\`\`\`
`;
}

function printCommitMessage(cleanedMessage: string): void {
  const firstLine = extractFirstLine(cleanedMessage);

  console.log('Generated commit message:\n');
  console.log(SEPARATOR);
  console.log(cleanedMessage);
  console.log(SEPARATOR);
  console.log('\nTo use this message, run:');
  console.log(`   git commit -m "${firstLine}"`);
}

async function generateCommitMessage(): Promise<void> {
  const diff = getStagedDiff();

  if (diff === null) {
    console.error('Failed to get git diff. Make sure you have staged changes.');
    process.exit(1);
  }

  console.log('Generating commit message with Claude...\n');

  const client = new ClaudeClient();
  const prompt = buildCommitPrompt(diff);
  const message = await client.sendMessage(prompt, { temperature: COMMIT_TEMPERATURE });
  const cleanedMessage = stripCodeBlock(message);

  printCommitMessage(cleanedMessage);
}

generateCommitMessage().catch(handleError);
