import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveSelectOverlay } from '../src/index';

describe('AdaptiveSelectOverlay', () => {
  test('打开后显示标题栏，并锁住页面滚动', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onOk = vi.fn();
    render(
      <AntdConfigProvider locale={zhCN}>
        <AdaptiveSelectOverlay open title="选择" onClose={onClose} onOk={onOk}>
          内容
        </AdaptiveSelectOverlay>
      </AntdConfigProvider>,
    );

    expect(screen.getByText('选择')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    const css =
      document.getElementById('antd-ui-adaptive-select-overlay-style')?.textContent ?? '';
    const bodyStyle =
      document
        .querySelector('.antd-ui-adaptive-select-overlay .ant-drawer-body')
        ?.getAttribute('style') ?? '';
    expect(css).toContain('safe-area-inset-bottom');
    expect(css).toContain('safe-area-inset-top');
    expect(css).toContain('70vh');
    expect(css).toContain('70dvh');
    expect(css).toContain('min-height: 56px');
    expect(css).toContain('antd-ui-adaptive-select-overlay-balance');
    expect(
      document.querySelectorAll('.antd-ui-adaptive-select-overlay-balance'),
    ).toHaveLength(2);
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('70dvh');
    expect(bodyStyle).not.toContain('padding: 0');
    expect(bodyStyle).toContain('--antd-ui-adaptive-select-overlay-color-bg');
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
        <AdaptiveSelectOverlay
          open
          title="选择"
          maxHeight="100dvh"
          onClose={() => {}}
          onOk={() => {}}
        >
          内容
        </AdaptiveSelectOverlay>
      </AntdConfigProvider>,
    );

    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('100dvh');
  });
});
