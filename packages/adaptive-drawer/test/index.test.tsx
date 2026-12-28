import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveDrawer } from '../src/index.ts';

describe('AdaptiveDrawer', () => {
  test('打开后显示标题栏，并锁住页面滚动', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onOk = vi.fn();
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer open title="选择" onClose={onClose} onOk={onOk}>
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(screen.getByText('选择')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    const css =
      document.getElementById('antd-ui-adaptive-drawer-style')?.textContent ?? '';
    const bodyStyle =
      document
        .querySelector('.antd-ui-adaptive-drawer .ant-drawer-body')
        ?.getAttribute('style') ?? '';
    expect(css).toContain('safe-area-inset-bottom');
    expect(css).toContain('70vh');
    expect(css).toContain('70dvh');
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('70dvh');
    expect(bodyStyle).not.toContain('padding: 0');
    expect(bodyStyle).toContain('--antd-ui-adaptive-drawer-color-bg');
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');
    expect(
      document.querySelector<HTMLElement>('.ant-drawer-content-wrapper')?.style.height,
    ).toBe('auto');

    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onOk).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('可覆盖最大高度', () => {
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveDrawer
          open
          title="选择"
          maxHeight="100dvh"
          onClose={() => {}}
          onOk={() => {}}
        >
          内容
        </AdaptiveDrawer>
      </AntdConfigProvider>,
    );

    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('100dvh');
  });
});
