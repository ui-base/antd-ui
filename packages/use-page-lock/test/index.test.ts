import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { usePageLock } from '../src/index';

/** 模拟滑动，返回这次滑动是否被拦截。 */
function swipeBlocked(target: Element, dx = 0, dy = -100, fingers = 1): boolean {
  const send = (type: string, clientX: number, clientY: number) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    const touches = Array.from({ length: fingers }, () => ({ clientX, clientY }));
    Object.defineProperty(event, 'touches', { value: touches });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  };
  send('touchstart', 200, 200);
  return send('touchmove', 200 + dx, 200 + dy);
}

function mountLayer(): HTMLElement {
  const layer = document.createElement('div');
  layer.style.position = 'fixed';
  return document.body.appendChild(layer);
}

function createBox(overflow: string, parent: HTMLElement = mountLayer()): HTMLElement {
  const box = document.createElement('div');
  box.style.overflowX = overflow;
  box.style.overflowY = overflow;
  Object.defineProperties(box, {
    clientHeight: { value: 100 },
    scrollHeight: { value: 300 },
    clientWidth: { value: 100 },
    scrollWidth: { value: 300 },
  });
  return parent.appendChild(box);
}

afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
  document.body.innerHTML = '';
  window.scrollTo(0, 0);
});

describe('usePageLock', () => {
  test('打开时拦截背景滑动且不改 body 样式，关闭后恢复', () => {
    const box = createBox('hidden');
    const { rerender } = renderHook(({ open }) => usePageLock(open), {
      initialProps: { open: true },
    });

    expect(swipeBlocked(box)).toBe(true);
    expect(document.body.getAttribute('style')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');

    rerender({ open: false });
    expect(swipeBlocked(box)).toBe(false);
  });

  test('只放行还能沿滑动方向继续滚动的区域', () => {
    const box = createBox('auto');
    const child = box.appendChild(document.createElement('span'));
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(child)).toBe(false);
    expect(swipeBlocked(child, 0, 100)).toBe(true);
    expect(swipeBlocked(child, -100, 0)).toBe(false);
    expect(swipeBlocked(child, 100, 0)).toBe(true);

    box.scrollTop = 200;
    expect(swipeBlocked(child)).toBe(true);
    expect(swipeBlocked(child, 0, 100)).toBe(false);
  });

  test('RTL 下横向滚动方向相反', () => {
    const box = createBox('auto');
    box.style.direction = 'rtl';
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 100, 0)).toBe(false);
    expect(swipeBlocked(box, -100, 0)).toBe(true);
  });

  test('保留双指手势和原生滑块的拖动', () => {
    const box = createBox('hidden');
    const range = box.appendChild(document.createElement('input'));
    range.type = 'range';
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 0, -100, 2)).toBe(false);
    expect(swipeBlocked(range, -100, 0)).toBe(false);
  });

  test('起手偏斜时，任一方向能滚动就放行', () => {
    const box = createBox('auto');
    box.style.overflowX = 'hidden';
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 8, -6)).toBe(false);
    expect(swipeBlocked(box, 20, -2)).toBe(true);
  });

  test('保留拖动文字选择手柄的手势', () => {
    const box = createBox('hidden');
    const text = box.appendChild(document.createElement('p'));
    text.textContent = '可以选中的文字';
    const input = box.appendChild(document.createElement('input'));
    input.value = 'abcdef';
    renderHook(() => usePageLock(true));

    window.getSelection()?.selectAllChildren(text);
    expect(swipeBlocked(text)).toBe(false);
    window.getSelection()?.removeAllRanges();
    expect(swipeBlocked(text)).toBe(true);

    input.focus();
    input.setSelectionRange(0, 3);
    expect(swipeBlocked(input)).toBe(false);
    input.setSelectionRange(3, 3);
    expect(swipeBlocked(input)).toBe(true);
  });

  test('弹层挂在页面滚动容器里时，不放行背景容器', () => {
    const layout = createBox('auto', document.body);
    const overlay = layout.appendChild(document.createElement('div'));
    overlay.style.position = 'fixed';
    const inner = overlay.appendChild(createBox('auto', overlay));
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(overlay)).toBe(true);
    expect(swipeBlocked(inner)).toBe(false);
    expect(swipeBlocked(layout)).toBe(true);
  });

  test('背景页上的滚动区域也不能滑', () => {
    const background = createBox('auto', document.body);
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(background)).toBe(true);
  });

  test('起手位移很小时先不拦截，避免锁死后续滑动', () => {
    const box = createBox('auto');
    box.scrollTop = 50;
    box.scrollLeft = 50;
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 3, -2)).toBe(false);
    expect(swipeBlocked(box, 4, 3)).toBe(false);
  });

  test('不能滚动的区域起手就拦截', () => {
    const box = createBox('hidden');
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 3, -2)).toBe(true);
  });

  test('判定为内部滚动后，同一次滑动不再拦截', () => {
    const box = createBox('auto');
    const child = box.appendChild(document.createElement('span'));
    renderHook(() => usePageLock(true));

    const send = (type: string, clientX: number, clientY: number) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'touches', { value: [{ clientX, clientY }] });
      child.dispatchEvent(event);
      return event.defaultPrevented;
    };

    send('touchstart', 200, 200);
    expect(send('touchmove', 200, 160)).toBe(false);
    box.scrollTop = 80;
    expect(send('touchmove', 200, 120)).toBe(false);
  });

  test('内部滚动顶到头后，继续滑动不再带动背景', () => {
    const box = createBox('auto');
    const child = box.appendChild(document.createElement('span'));
    renderHook(() => usePageLock(true));

    const send = (type: string, clientX: number, clientY: number) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'touches', { value: [{ clientX, clientY }] });
      child.dispatchEvent(event);
      return event.defaultPrevented;
    };

    send('touchstart', 200, 200);
    expect(send('touchmove', 200, 160)).toBe(false);
    box.scrollTop = 200;
    expect(send('touchmove', 200, 80)).toBe(true);
  });

  test('已经顶到头时，起手反向滑动立刻拦截', () => {
    const box = createBox('auto');
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box, 0, 4)).toBe(true);
  });

  test('内部元素阻止冒泡时仍然拦截', () => {
    const box = createBox('hidden');
    box.addEventListener('touchstart', (event) => event.stopPropagation());
    box.addEventListener('touchmove', (event) => event.stopPropagation());
    renderHook(() => usePageLock(true));

    expect(swipeBlocked(box)).toBe(true);
  });

  test('页面被边缘滑动带走时，滚回打开前的位置', async () => {
    window.scrollTo(0, 120);
    renderHook(() => usePageLock(true));

    window.scrollTo(0, 240);
    await vi.waitFor(() => {
      expect(window.scrollY).toBe(120);
    });
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.getAttribute('style')).toBeNull();
  });

  test('多层叠加时，最后一层关闭后才恢复', () => {
    const box = createBox('hidden');
    const first = renderHook(() => usePageLock(true));
    const second = renderHook(() => usePageLock(true));

    second.unmount();
    expect(swipeBlocked(box)).toBe(true);
    first.unmount();
    expect(swipeBlocked(box)).toBe(false);
  });
});
