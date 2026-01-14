import { expect, test, describe } from 'bun:test';
import { add, sum } from './index';

describe('add', () => {
  test('正の数の加算', () => {
    expect(add(2, 3)).toBe(5);
  });

  test('負の数の加算', () => {
    expect(add(-2, -3)).toBe(-5);
  });

  test('ゼロとの加算', () => {
    expect(add(5, 0)).toBe(5);
  });
});

describe('sum', () => {
  test('配列の合計を計算', () => {
    expect(sum([1, 2, 3, 4, 5])).toBe(15);
  });

  test('空配列の合計', () => {
    expect(sum([])).toBe(0);
  });

  test('単一要素の合計', () => {
    expect(sum([42])).toBe(42);
  });
});
