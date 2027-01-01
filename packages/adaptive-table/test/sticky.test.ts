import { describe, expect, test } from 'vitest';
import { findScrollParent, mergeSticky } from '../src/sticky';

describe('findScrollParent', () => {
  test('找到最近一层纵向滚动容器', () => {
    const outer = document.createElement('div');
    outer.style.overflow = 'auto';
    const inner = document.createElement('div');
    inner.style.overflow = 'hidden';
    const start = document.createElement('div');
    outer.append(inner);
    inner.append(start);
    document.body.append(outer);

    expect(findScrollParent(start)).toBe(outer);
    outer.remove();
  });

  test('没有滚动祖先时回到窗口', () => {
    const start = document.createElement('div');
    document.body.append(start);

    expect(findScrollParent(start)).toBe(window);
    start.remove();
  });
});

describe('mergeSticky', () => {
  test('未传 getContainer 时绑到给定容器', () => {
    const box = document.createElement('div');
    const merged = mergeSticky(true, box);

    expect(merged).toEqual({ getContainer: expect.any(Function) });
    expect(merged && merged !== true ? merged.getContainer?.() : null).toBe(box);
  });

  test('调用方传入 getContainer 时保持原样', () => {
    const custom = () => window;
    const sticky = { offsetHeader: 48, getContainer: custom };

    expect(mergeSticky(sticky, document.createElement('div'))).toBe(sticky);
  });
});
