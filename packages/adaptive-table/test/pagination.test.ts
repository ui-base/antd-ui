import { describe, expect, test } from 'vitest';
import { resolveMobilePaginationAlign } from '../src/pagination';

describe('resolveMobilePaginationAlign', () => {
  test('默认居中', () => {
    expect(resolveMobilePaginationAlign({})).toBe('center');
    expect(resolveMobilePaginationAlign({ placement: ['bottomCenter'] })).toBe('center');
  });

  test('跟随 placement', () => {
    expect(resolveMobilePaginationAlign({ placement: ['bottomStart'] })).toBe('start');
    expect(resolveMobilePaginationAlign({ placement: ['bottomEnd'] })).toBe('end');
  });

  test('传入 align 时优先用 align', () => {
    expect(
      resolveMobilePaginationAlign({
        align: 'start',
        placement: ['bottomEnd'],
      }),
    ).toBe('start');
  });
});
