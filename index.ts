/**
 * サンプル関数：2つの数値を加算
 */
export function add(a: number, b: number): number {
  return a + b;
}

/**
 * サンプル関数：配列の合計を計算
 */
export function sum(numbers: readonly number[]): number {
  return numbers.reduce<number>((acc, n) => acc + n, 0);
}

// メイン実行
if (import.meta.main) {
  console.log('Hello via Bun!');
  console.log('2 + 3 =', add(2, 3));
  console.log('[1, 2, 3, 4, 5] の合計 =', sum([1, 2, 3, 4, 5]));
}