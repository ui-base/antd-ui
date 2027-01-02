import { describe, expect, test, vi } from 'vitest';
import { scrollActiveTabToCenter } from '../src/scroll';

function createRoot(overflow: boolean): HTMLElement {
  const root = document.createElement('div');
  root.className = 'antd-ui-adaptive-tabs antd-ui-adaptive-tabs-mobile ant-tabs-top';
  root.innerHTML = `
    <div class="ant-tabs-nav">
      <div class="ant-tabs-nav-wrap">
        <div class="ant-tabs-nav-list">
          <div class="ant-tabs-tab ant-tabs-tab-active">城市 4</div>
        </div>
      </div>
    </div>
  `;
  const wrap = root.querySelector<HTMLElement>('.ant-tabs-nav-wrap')!;
  Object.defineProperty(wrap, 'scrollWidth', {
    configurable: true,
    value: overflow ? 800 : 320,
  });
  Object.defineProperty(wrap, 'clientWidth', {
    configurable: true,
    value: 320,
  });
  Object.defineProperty(wrap, 'scrollHeight', {
    configurable: true,
    value: 44,
  });
  Object.defineProperty(wrap, 'clientHeight', {
    configurable: true,
    value: 44,
  });
  return root;
}

describe('scrollActiveTabToCenter', () => {
  test('标签栏溢出时把激活标签滚到中间', () => {
    const root = createRoot(true);
    const tab = root.querySelector<HTMLElement>('.ant-tabs-tab-active')!;
    const scrollIntoView = vi.fn();
    tab.scrollIntoView = scrollIntoView;

    scrollActiveTabToCenter(root, 'smooth');

    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  });

  test('标签栏未溢出时不滚动', () => {
    const root = createRoot(false);
    const tab = root.querySelector<HTMLElement>('.ant-tabs-tab-active')!;
    const scrollIntoView = vi.fn();
    tab.scrollIntoView = scrollIntoView;

    scrollActiveTabToCenter(root);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  test('PC 不滚动标签栏', () => {
    const root = createRoot(true);
    root.classList.remove('antd-ui-adaptive-tabs-mobile');
    const tab = root.querySelector<HTMLElement>('.ant-tabs-tab-active')!;
    const scrollIntoView = vi.fn();
    tab.scrollIntoView = scrollIntoView;

    scrollActiveTabToCenter(root);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
