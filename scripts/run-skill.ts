#!/usr/bin/env bun
import { ClaudeClient } from './claude-client';
import { execSync } from 'child_process';
import { readFileSync } from 'fs';

/**
 * ClaudeCodePluginのスキルを実行
 */
async function runSkill(skillName: string) {
  const client = new ClaudeClient();

  // スキルファイルを読み込み
  const skillPath = `../ClaudeCodePlugin/skills/${skillName}/SKILL.md`;
  let skillContent: string;

  try {
    skillContent = readFileSync(skillPath, 'utf-8');
  } catch (error) {
    console.error(`❌ Skill not found: ${skillName}`);
    console.error(`   Expected path: ${skillPath}`);
    process.exit(1);
  }

  console.log(`🚀 Running skill: ${skillName}\n`);

  // プロジェクトのコンテキストを収集
  const context = collectProjectContext();

  const prompt = `
あなたはClaude Codeのスキル実行エージェントです。以下のスキル定義に従って、プロジェクトのタスクを実行してください。

【スキル定義】:
${skillContent}

【プロジェクトコンテキスト】:
${context}

上記のスキル定義に従って、必要なタスクを実行し、結果を報告してください。
実際のコマンド実行はできないので、実行すべきコマンドと期待される結果を説明してください。
`;

  const result = await client.sendMessage(prompt, { temperature: 0.7 });

  console.log('📊 Skill execution result:\n');
  console.log('─'.repeat(80));
  console.log(result);
  console.log('─'.repeat(80));
}

/**
 * プロジェクトのコンテキスト情報を収集
 */
function collectProjectContext(): string {
  const context: string[] = [];

  // package.jsonを読み込み
  try {
    const packageJson = readFileSync('package.json', 'utf-8');
    context.push('【package.json】:\n' + packageJson);
  } catch {}

  // プロジェクトの構造
  try {
    const structure = execSync('find . -type f -not -path "./node_modules/*" -not -path "./.git/*" | head -20', {
      encoding: 'utf-8',
    });
    context.push('\n【プロジェクト構造（抜粋）】:\n' + structure);
  } catch {}

  // Git status
  try {
    const gitStatus = execSync('git status --short', { encoding: 'utf-8' });
    if (gitStatus.trim()) {
      context.push('\n【Git Status】:\n' + gitStatus);
    }
  } catch {}

  return context.join('\n');
}

// コマンドライン引数からスキル名を取得
const skillName = process.argv[2];

if (!skillName) {
  console.error('❌ Usage: bun scripts/run-skill.ts <skill-name>');
  console.error('   Available skills: example-test, validation-check');
  process.exit(1);
}

// 実行
runSkill(skillName).catch((error) => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
