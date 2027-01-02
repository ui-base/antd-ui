import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveDrawer } from '../src/index';

/** 模拟单指滑动，返回这次滑动是否被拦截。 */
function swipeBlocked(target: Element): boolean {
  const send = (type: string, clientX: number, clientY: number) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'touches', { value: [{ clientX, clientY }] });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  };
  send('touchstart', 200, 200);
  return send('touchmove', 200, 100);
}

describe('AdaptiveDrawer', () => {
  test('打开后显示内容，并锁住页面滚动', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="详情" placement="bottom" onClose={onClose}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(screen.getByText('详情')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-drawer')).toBeTruthy();
    expect(document.querySelector('.ant-drawer-bottom')).toBeTruthy();
    expect(document.querySelector('.ant-drawer-close-end')).toBeTruthy();
    expect(swipeBlocked(document.querySelector('.ant-drawer-mask')!)).toBe(true);
    expect(document.body.style.position).toBe('');

    const css =
      document.getElementById('antd-ui-adaptive-drawer-style')?.textContent ?? '';
    expect(css).toContain('safe-area-inset-bottom');
    expect(css).toContain('safe-area-inset-top');
    expect(css).toContain('safe-area-inset-left');
    expect(css).toContain('safe-area-inset-right');
    expect(css).toContain('padding-inline: var(--ant-padding, 16px)');
    expect(css).toContain('overscroll-behavior: contain');
    expect(css).toContain('.ant-drawer.antd-ui-adaptive-drawer .ant-drawer-section');
    expect(css).toContain('touch-action: pan-x pan-y');

    await user.click(screen.getByRole('button', { name: /close|关闭/i }));
    expect(onClose).toHaveBeenCalled();
  });

  test('可从四个方向滑出', () => {
    const { rerender } = render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="右侧" placement="right" onClose={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );
    expect(document.querySelector('.ant-drawer-right')).toBeTruthy();

    rerender(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="左侧" placement="left" onClose={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );
    expect(document.querySelector('.ant-drawer-left')).toBeTruthy();

    rerender(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="顶部" placement="top" onClose={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );
    expect(document.querySelector('.ant-drawer-top')).toBeTruthy();

    rerender(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="底部" placement="bottom" onClose={() => {}}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );
    expect(document.querySelector('.ant-drawer-bottom')).toBeTruthy();
  });

  test('底部抽屉可限制最大高度', () => {
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer
          open
          title="选择"
          placement="bottom"
          size="auto"
          maxHeight="70dvh"
          onClose={() => {}}
        >
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('70dvh');
    expect(document.querySelector('.antd-ui-adaptive-drawer-wrapper-max')).toBeTruthy();
    expect(document.querySelector('.antd-ui-adaptive-drawer-auto')).toBeTruthy();
  });

  test('可把关闭按钮改回左侧', () => {
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer
          open
          title="详情"
          closable={{ placement: 'start' }}
          onClose={() => {}}
        >
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(document.querySelector('.ant-drawer-close')).toBeTruthy();
    expect(document.querySelector('.ant-drawer-close-end')).toBeNull();
  });
});
