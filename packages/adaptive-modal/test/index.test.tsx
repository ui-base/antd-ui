import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider, Button } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveModal } from '../src/index';

function buttonName(text: string) {
  return new RegExp(text.split('').join('\\s*'));
}

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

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

describe('AdaptiveModal', () => {
  test('桌面端打开 Modal，并触发确定与取消', async () => {
    const user = userEvent.setup();
    const onOk = vi.fn();
    const onCancel = vi.fn();
    render(
      <Wrapper isMobile={false}>
        <AdaptiveModal open title="编辑" onOk={onOk} onCancel={onCancel}>
          内容
        </AdaptiveModal>
      </Wrapper>,
    );

    expect(screen.getByText('编辑')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    expect(document.querySelector('.ant-modal')).toBeTruthy();
    expect(document.querySelector('.ant-drawer')).toBeNull();

    const css =
      document.getElementById('antd-ui-adaptive-modal-style')?.textContent ?? '';
    expect(css).toContain('padding-inline: 0');
    expect(css).toContain('--antd-ui-adaptive-modal-pc-padding-inline');

    await user.click(screen.getByRole('button', { name: buttonName('确定') }));
    expect(onOk).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: buttonName('取消') }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('没有 onOk 时不渲染默认底栏', () => {
    render(
      <Wrapper isMobile={false}>
        <AdaptiveModal open title="详情" onCancel={() => {}}>
          只读
        </AdaptiveModal>
      </Wrapper>,
    );

    expect(screen.getByText('只读')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: buttonName('确定') })).toBeNull();
  });

  test('移动端没有底栏时由内容区留出底部安全区', () => {
    render(
      <Wrapper isMobile>
        <AdaptiveModal open title="详情" footer={null} onCancel={() => {}}>
          只读
        </AdaptiveModal>
      </Wrapper>,
    );

    expect(screen.getByText('只读')).toBeInTheDocument();
    expect(document.querySelector('.ant-drawer-footer')).toBeNull();
    expect(document.querySelector('.antd-ui-adaptive-modal-with-footer')).toBeNull();
    const css =
      document.getElementById('antd-ui-adaptive-modal-style')?.textContent ?? '';
    const drawerCss =
      document.getElementById('antd-ui-adaptive-drawer-style')?.textContent ?? '';
    expect(css).toContain(
      'padding-bottom: max(\n    0px,\n    calc(\n      var(--antd-ui-adaptive-modal-padding, 16px) - env(safe-area-inset-bottom, 0px)\n    )\n  )',
    );
    expect(css).not.toContain('ant-drawer-header');
    expect(drawerCss).toContain('safe-area-inset-bottom');
  });

  test('可传入自定义底栏', () => {
    render(
      <Wrapper isMobile={false}>
        <AdaptiveModal
          open
          title="自定义"
          footer={<Button>关闭</Button>}
          onCancel={() => {}}
        >
          内容
        </AdaptiveModal>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '关闭' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: buttonName('确定') })).toBeNull();
  });

  test('移动端打开底部抽屉，标题在左、关闭在右，确定按钮铺满宽度', async () => {
    const user = userEvent.setup();
    const onOk = vi.fn();
    const onCancel = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveModal open title="编辑" onOk={onOk} onCancel={onCancel}>
          内容
        </AdaptiveModal>
      </Wrapper>,
    );

    expect(screen.getByText('编辑')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-modal')).toBeTruthy();
    expect(document.querySelector('.antd-ui-adaptive-modal-with-footer')).toBeTruthy();
    expect(document.querySelector('.ant-drawer')).toBeTruthy();
    expect(document.querySelector('.ant-modal')).toBeNull();
    expect(document.querySelector('.antd-ui-adaptive-select-overlay')).toBeNull();
    expect(document.querySelector('.ant-drawer-close-end')).toBeTruthy();
    expect(swipeBlocked(document.querySelector('.ant-drawer-mask')!)).toBe(true);
    expect(document.body.style.position).toBe('');

    const css =
      document.getElementById('antd-ui-adaptive-modal-style')?.textContent ?? '';
    const drawerCss =
      document.getElementById('antd-ui-adaptive-drawer-style')?.textContent ?? '';
    expect(drawerCss).toContain('safe-area-inset-bottom');
    expect(drawerCss).toContain('safe-area-inset-top');
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('85dvh');
    expect(css).toContain('min-height: 0');
    expect(css).toContain('overflow: auto');
    expect(css).toContain('100dvh - 124px');
    expect(css).not.toContain('ant-drawer-header');
    expect(css).toContain(
      '.antd-ui-adaptive-modal-with-footer.ant-drawer-section .ant-drawer-body {\n  padding-bottom: 0;\n}',
    );
    expect(css).toContain('margin-top: var(--antd-ui-adaptive-modal-padding, 16px)');
    expect(css).toContain('16px');
    expect(drawerCss).toContain('padding-inline: var(--ant-padding, 16px)');
    expect(document.querySelector('.ant-drawer-footer')).toBeTruthy();

    const okButton = screen.getByRole('button', { name: buttonName('确定') });
    expect(okButton.className).toContain('ant-btn-block');
    await user.click(okButton);
    expect(onOk).toHaveBeenCalledTimes(1);

    const closeButton =
      document.querySelector<HTMLButtonElement>('.ant-drawer-close') ??
      screen.getByRole('button', { name: /close|关闭/i });
    await user.click(closeButton);
    expect(onCancel).toHaveBeenCalled();
  });

  test('Promise onOk 期间进入 loading', async () => {
    const user = userEvent.setup();
    let resolveOk: (() => void) | undefined;
    const onOk = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveOk = resolve;
        }),
    );
    render(
      <Wrapper isMobile>
        <AdaptiveModal open title="提交" onOk={onOk} onCancel={() => {}}>
          内容
        </AdaptiveModal>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: buttonName('确定') }));
    expect(onOk).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: buttonName('确定') }).className,
      ).toContain('ant-btn-loading');
    });
    resolveOk?.();
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: buttonName('确定') }).className,
      ).not.toContain('ant-btn-loading');
    });
  });
});
