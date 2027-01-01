import { describe, expect, test } from 'vitest';
import { readClassicScrollbar } from '../src/classic-scrollbar';

function stubSize(
  element: HTMLElement,
  size: { offsetWidth: number; offsetHeight: number },
) {
  Object.defineProperties(element, {
    offsetWidth: { configurable: true, get: () => size.offsetWidth },
    offsetHeight: { configurable: true, get: () => size.offsetHeight },
  });
}

describe('readClassicScrollbar', () => {
  test('内层比外层窄或矮时，说明滚动条占了位置', () => {
    const outer = document.createElement('div');
    const inner = document.createElement('div');
    stubSize(outer, { offsetWidth: 100, offsetHeight: 100 });
    stubSize(inner, { offsetWidth: 85, offsetHeight: 100 });
    expect(readClassicScrollbar(outer, inner)).toBe(true);

    stubSize(inner, { offsetWidth: 100, offsetHeight: 85 });
    expect(readClassicScrollbar(outer, inner)).toBe(true);
  });

  test('内外尺寸一样时，滚动条盖在内容上', () => {
    const outer = document.createElement('div');
    const inner = document.createElement('div');
    stubSize(outer, { offsetWidth: 100, offsetHeight: 100 });
    stubSize(inner, { offsetWidth: 100, offsetHeight: 100 });
    expect(readClassicScrollbar(outer, inner)).toBe(false);
  });

  test('还没有尺寸时先不判断', () => {
    const outer = document.createElement('div');
    const inner = document.createElement('div');
    stubSize(outer, { offsetWidth: 0, offsetHeight: 0 });
    stubSize(inner, { offsetWidth: 0, offsetHeight: 0 });
    expect(readClassicScrollbar(outer, inner)).toBeNull();
  });
});
