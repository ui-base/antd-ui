import { describe, expect, test } from 'vitest';
import {
  clampPage,
  getPageCount,
  parseJumpInput,
  resolveAlign,
  resolvePageSizeOptions,
  resolveShowQuickJumper,
  resolveShowSizeChanger,
} from '../src/page';

describe('page', () => {
  test('按总数和每页条数计算页数', () => {
    expect(getPageCount(0, 10)).toBe(1);
    expect(getPageCount(10, 10)).toBe(1);
    expect(getPageCount(11, 10)).toBe(2);
  });

  test('页码夹在有效范围内', () => {
    expect(clampPage(0, 3)).toBe(1);
    expect(clampPage(9, 3)).toBe(3);
    expect(clampPage(2, 3)).toBe(2);
  });

  test('未指定时总数超过 50 才显示每页条数', () => {
    expect(resolveShowSizeChanger(undefined, 50)).toBe(false);
    expect(resolveShowSizeChanger(undefined, 51)).toBe(true);
    expect(resolveShowSizeChanger(true, 10)).toBe(true);
    expect(resolveShowSizeChanger(false, 100)).toBe(false);
  });

  test('超过一页且传入 showQuickJumper 才显示跳页输入', () => {
    expect(resolveShowQuickJumper(undefined, 9)).toBe(false);
    expect(resolveShowQuickJumper(true, 1)).toBe(false);
    expect(resolveShowQuickJumper(true, 9)).toBe(true);
    expect(resolveShowQuickJumper({ goButton: true }, 9)).toBe(true);
  });

  test('解析跳页输入', () => {
    expect(parseJumpInput('', 9)).toBe('');
    expect(parseJumpInput('4', 9)).toBe('4');
    expect(parseJumpInput('12', 9)).toBe('9');
    expect(parseJumpInput('a', 9)).toBeNull();
  });

  test('未传 align 时居中', () => {
    expect(resolveAlign(undefined)).toBe('center');
    expect(resolveAlign('start')).toBe('start');
    expect(resolveAlign('end')).toBe('end');
  });

  test('当前每页条数会补进选项', () => {
    expect(resolvePageSizeOptions([10, 20], 15)).toEqual([10, 15, 20]);
  });
});
