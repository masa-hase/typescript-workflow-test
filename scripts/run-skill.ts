#!/usr/bin/env bun
import { execSync } from 'child_process';
import { readFileSync } from 'fs';

import { ClaudeClient } from './claude-client.ts';

const SEPARATOR = '\u2500'.repeat(80);

function readSkillFile(skillName: string): string | null {
  const skillPath = `../ClaudeCodePlugin/skills/${skillName}/SKILL.md`;
  try {
    return readFileSync(skillPath, 'utf-8');
  } catch {
    console.error(`Skill not found: ${skillName}`);
    console.error(`   Expected path: ${skillPath}`);
    return null;
  }
}

function readPackageJson(): string | null {
  try {
    return readFileSync('package.json', 'utf-8');
  } catch {
    return null;
  }
}

function getProjectStructure(): string | null {
  try {
    return execSync('find . -type f -not -path "./node_modules/*" -not -path "./.git/*" | head -20', {
      encoding: 'utf-8',
    });
  } catch {
    return null;
  }
}

function getGitStatus(): string | null {
  try {
    const status = execSync('git status --short', { encoding: 'utf-8' });
    return status.trim() || null;
  } catch {
    return null;
  }
}

function collectProjectContext(): string {
  const sections: string[] = [];

  const packageJson = readPackageJson();
  if (packageJson) {
    sections.push('【package.json】:\n' + packageJson);
  }

  const structure = getProjectStructure();
  if (structure) {
    sections.push('【プロジェクト構造（抜粋）】:\n' + structure);
  }

  const gitStatus = getGitStatus();
  if (gitStatus) {
    sections.push('【Git Status】:\n' + gitStatus);
  }

  return sections.join('\n\n');
}

function buildSkillPrompt(skillContent: string, context: string): string {
  return `
あなたはClaude Codeのスキル実行エージェントです。以下のスキル定義に従って、プロジェクトのタスクを実行してください。

【スキル定義】:
${skillContent}

【プロジェクトコンテキスト】:
${context}

上記のスキル定義に従って、必要なタスクを実行し、結果を報告してください。
実際のコマンド実行はできないので、実行すべきコマンドと期待される結果を説明してください。
`;
}

async function runSkill(skillName: string): Promise<void> {
  const skillContent = readSkillFile(skillName);
  if (!skillContent) {
    process.exit(1);
  }

  console.log(`Running skill: ${skillName}\n`);

  const context = collectProjectContext();
  const prompt = buildSkillPrompt(skillContent, context);
  const client = new ClaudeClient();
  const result = await client.sendMessage(prompt, { temperature: 0.7 });

  console.log('Skill execution result:\n');
  console.log(SEPARATOR);
  console.log(result);
  console.log(SEPARATOR);
}

function main(): void {
  const skillName = process.argv[2];

  if (!skillName) {
    console.error('Usage: bun scripts/run-skill.ts <skill-name>');
    console.error('   Available skills: example-test, validation-check');
    process.exit(1);
  }

  runSkill(skillName).catch((error: Error) => {
    console.error('Error:', error.message);
    process.exit(1);
  });
}

main();
