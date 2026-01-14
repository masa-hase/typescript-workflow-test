/**
 * 共通ユーティリティ
 */

export const SEPARATOR = '\u2500'.repeat(80);

export function handleError(error: Error): never {
  console.error('Error:', error.message);
  process.exit(1);
}
