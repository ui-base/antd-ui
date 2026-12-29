import { describe, expect, test } from 'vitest';
import {
  divideNumbers,
  mulDivNumbers,
  multiplyNumbers,
  numberToRatio,
  roundRatio,
} from '../src/decimal';

describe('decimal', () => {
  test('解析整数、小数和科学计数法', () => {
    expect(numberToRatio(12)).toEqual({ numer: 12n, denom: 1n });
    expect(numberToRatio(1.25)).toEqual({ numer: 5n, denom: 4n });
    expect(numberToRatio(-0.5)).toEqual({ numer: -1n, denom: 2n });
    expect(numberToRatio(1e-7)).toEqual({ numer: 1n, denom: 10_000_000n });
  });

  test('乘除后按指定小数位四舍五入', () => {
    expect(roundRatio(multiplyNumbers(12.34, 7.2), 2)).toBe(88.85);
    expect(roundRatio(divideNumbers(88.85, 7.2), 4)).toBe(12.3403);
    expect(roundRatio(mulDivNumbers(1000, 100, 7.2), 2)).toBe(72);
  });

  test('中点远离 0', () => {
    expect(roundRatio(numberToRatio(1.005), 2)).toBe(1.01);
    expect(roundRatio(numberToRatio(-1.005), 2)).toBe(-1.01);
  });
});
