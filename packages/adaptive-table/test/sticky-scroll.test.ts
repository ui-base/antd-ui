import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  bindStickyScroll,
  isEdgeFixedHeader,
  STICKY_SCROLL_ATTR,
  STICKY_SCROLL_DISTANCE,
} from '../src/sticky-scroll';

function cellHtml(cells: string[], tag: 'th' | 'td') {
  return cells.map((name) => `<${tag} class="ant-table-cell ${name}"></${tag}>`).join('');
}

function createTable(cells: string[], scrollWidth = 700, summaryCells?: string[]) {
  const root = document.createElement('div');
  root.innerHTML = `
    <div class="ant-table-container">
      <div class="ant-table-header"><table><thead><tr>${cellHtml(cells, 'th')}</tr></thead></table></div>
      <div class="ant-table-body"><table></table></div>
      ${
        summaryCells
          ? `<div class="ant-table-summary"><table><tfoot><tr>${cellHtml(summaryCells, 'td')}</tr></tfoot></table></div>`
          : ''
      }
    </div>`;
  const container = root.querySelector<HTMLElement>('.ant-table-container')!;
  const header = root.querySelector<HTMLElement>('.ant-table-header')!;
  const body = root.querySelector<HTMLElement>('.ant-table-body')!;
  Object.defineProperty(body, 'scrollWidth', { value: scrollWidth });
  Object.defineProperty(body, 'clientWidth', { value: 300 });
  document.body.appendChild(root);
  return { root, container, header };
}

const start = 'ant-table-cell-fix-start';
const end = 'ant-table-cell-fix-end';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('sticky 表头横滑', () => {
  test('固定列贴着两侧时才可按滚动进度位移', () => {
    expect(isEdgeFixedHeader(createTable([start, '', '', end]).header)).toBe(true);
    expect(isEdgeFixedHeader(createTable(['', start, '']).header)).toBe(false);
    expect(isEdgeFixedHeader(createTable(['', end, '']).header)).toBe(false);
  });

  test('支持时写入滚动距离，清理后还原', () => {
    vi.stubGlobal('CSS', { supports: () => true });
    const { root, container } = createTable([start, '', end]);
    const cleanup = bindStickyScroll(root);

    expect(container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(true);
    expect(container.style.getPropertyValue(STICKY_SCROLL_DISTANCE)).toBe('400px');
    cleanup?.();
    expect(container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(false);
  });

  test('浏览器不支持或没有横向溢出时沿用 antd 同步', () => {
    vi.stubGlobal('CSS', { supports: () => false });
    const unsupported = createTable(['', '']);
    expect(bindStickyScroll(unsupported.root)).toBeUndefined();

    vi.stubGlobal('CSS', { supports: () => true });
    const fit = createTable(['', ''], 300);
    bindStickyScroll(fit.root);
    expect(fit.container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(false);
  });

  test('固定汇总行贴边时一起启用，夹在中间则整表沿用 antd 同步', () => {
    vi.stubGlobal('CSS', { supports: () => true });
    const edged = createTable([start, '', end], 700, [start, '', end]);
    bindStickyScroll(edged.root);
    expect(edged.container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(true);

    const middle = createTable([start, '', end], 700, ['', start, '']);
    bindStickyScroll(middle.root);
    expect(middle.container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(false);
  });

  test('后出现的汇总行若固定列夹在中间，则改回 antd 同步', async () => {
    vi.stubGlobal('CSS', { supports: () => true });
    const { root, container } = createTable([start, '', end]);
    bindStickyScroll(root);
    expect(container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(true);

    container.insertAdjacentHTML(
      'beforeend',
      `<div class="ant-table-summary"><table><tfoot><tr>${cellHtml(['', start, ''], 'td')}</tr></tfoot></table></div>`,
    );
    await vi.waitFor(() => {
      expect(container.hasAttribute(STICKY_SCROLL_ATTR)).toBe(false);
    });
  });
});
