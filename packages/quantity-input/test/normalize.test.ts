import { describe, expect, test } from 'vitest';
import {
  canDecrease,
  canIncrease,
  resolveMin,
  resolvePrecision,
  resolveStep,
  snapQuantity,
} from '../src/normalize.ts';

describe('normalize', () => {
  test('非法 min / step 回退到默认值', () => {
    expect(resolveMin(undefined)).toBe(1);
    expect(resolveMin(Number.NaN)).toBe(1);
    expect(resolveStep(undefined)).toBe(1);
    expect(resolveStep(0)).toBe(1);
    expect(resolveStep(-2)).toBe(1);
  });

  test('precision 未传时跟随 step 小数位', () => {
    expect(resolvePrecision(undefined, 1)).toBe(0);
    expect(resolvePrecision(undefined, 0.5)).toBe(1);
    expect(resolvePrecision(2, 1)).toBe(2);
  });

  test('按步进对齐并夹在上下限', () => {
    expect(snapQuantity(8, 1, 10, 2, 0)).toBe(9);
    expect(snapQuantity(0, 1, 10, 1, 0)).toBe(1);
    expect(snapQuantity(12, 1, 10, 1, 0)).toBe(10);
    expect(snapQuantity(1.24, 0, undefined, 0.5, 1)).toBe(1);
  });

  test('加减按钮在边界禁用', () => {
    expect(canDecrease(1, 1, 1)).toBe(false);
    expect(canDecrease(2, 1, 1)).toBe(true);
    expect(canDecrease(null, 1, 1)).toBe(false);
    expect(canIncrease(10, 1, 10, 1)).toBe(false);
    expect(canIncrease(9, 1, 10, 1)).toBe(true);
    expect(canIncrease(null, 1, 10, 1)).toBe(true);
  });
});
