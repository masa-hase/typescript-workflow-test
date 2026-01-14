#!/usr/bin/env bun
import { ClaudeClient } from './claude-client';
import { execSync } from 'child_process';

/**
 * Gitの変更内容からコミットメッセージを生成
 */
async function generateCommitMessage() {
  const client = new ClaudeClient();

  // Git diffを取得
  let diff: string;
  try {
    diff = execSync('git diff --staged', { encoding: 'utf-8' });
  } catch (error) {
    console.error('❌ Failed to get git diff. Make sure you have staged changes.');
    process.exit(1);
  }

  if (!diff.trim()) {
    console.error('❌ No staged changes found. Please stage your changes first.');
    process.exit(1);
  }

  console.log('🤖 Generating commit message with Claude...\n');

  const prompt = `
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

  const message = await client.sendMessage(prompt, { temperature: 0.5 });

  // ```で囲まれている場合は取り除く
  const cleanedMessage = message
    .replace(/^```[\s\S]*?\n/, '')
    .replace(/\n```$/, '')
    .trim();

  console.log('📝 Generated commit message:\n');
  console.log('─'.repeat(80));
  console.log(cleanedMessage);
  console.log('─'.repeat(80));
  console.log('\n💡 To use this message, run:');
  console.log(`   git commit -m "${cleanedMessage.split('\n')[0]}"`);
}

// 実行
generateCommitMessage().catch((error) => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
