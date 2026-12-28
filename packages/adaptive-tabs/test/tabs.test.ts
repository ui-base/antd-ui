import { describe, expect, test } from 'vitest';
import { collectTabMetas, findAdjacentTabKey, resolveActiveKey } from '../src/tabs.ts';

const tabs = [
  { key: 'a', disabled: false },
  { key: 'b', disabled: true },
  { key: 'c', disabled: false },
];

describe('collectTabMetas', () => {
  test('从 items 读取 key 与禁用状态', () => {
    expect(
      collectTabMetas(
        [
          { key: 'home', label: '首页' },
          { key: 'mine', label: '我的', disabled: true },
        ],
        undefined,
      ),
    ).toEqual([
      { key: 'home', disabled: false },
      { key: 'mine', disabled: true },
    ]);
  });
});

describe('resolveActiveKey', () => {
  test('当前值缺失时回退到第一个标签', () => {
    expect(resolveActiveKey('missing', tabs)).toBe('a');
    expect(resolveActiveKey('c', tabs)).toBe('c');
    expect(
      resolveActiveKey(undefined, [
        { key: 'disabled', disabled: true },
        { key: 'ready', disabled: false },
      ]),
    ).toBe('disabled');
  });
});

describe('findAdjacentTabKey', () => {
  test('滑动时跳过禁用标签', () => {
    expect(findAdjacentTabKey(tabs, 'a', 1)).toBe('c');
    expect(findAdjacentTabKey(tabs, 'c', -1)).toBe('a');
  });

  test('到达两端时不再切换', () => {
    expect(findAdjacentTabKey(tabs, 'a', -1)).toBeUndefined();
    expect(findAdjacentTabKey(tabs, 'c', 1)).toBeUndefined();
  });
});
