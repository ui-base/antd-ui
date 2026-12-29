import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { CopyIcon } from '../src/index';
import { zh } from '../src/i18n/locales/zh-cn';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  return writeText;
}

afterEach(() => {
  document.getElementById('antd-ui-notice-mobile-toast')?.remove();
  vi.restoreAllMocks();
});

describe('CopyIcon', () => {
  test('默认渲染复制图标', () => {
    render(
      <Wrapper>
        <CopyIcon text="hello" />
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument();
  });

  test('复制图标默认浅灰，悬停规则使用正文色', () => {
    render(
      <Wrapper>
        <CopyIcon text="color" />
      </Wrapper>,
    );

    const style = document.getElementById('antd-ui-copy-icon-style');
    expect(style?.textContent).toContain('--antd-ui-copy-icon-color');
    expect(style?.textContent).toContain('--antd-ui-copy-icon-color-hover');
    expect(style?.textContent).toContain('.antd-ui-copy-icon-btn:hover');
    expect(style?.textContent).toContain(':not(.antd-ui-copy-icon-disabled)');
    expect(style?.textContent).toContain(
      'color: var(--antd-ui-copy-icon-color, rgba(0, 0, 0, 0.45))',
    );
  });

  test('点击图标会复制文本', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    render(
      <Wrapper>
        <CopyIcon text="hello-icon" onCopy={onCopy} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('hello-icon');
    });
    expect(onCopy).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '复制成功' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveTextContent('复制成功');
    });
    await waitFor(
      () => {
        expect(screen.getByRole('tooltip')).toHaveTextContent('复制');
        expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument();
      },
      { timeout: 1500 },
    );
  });

  test('自定义 Button 作为 children 时点击即可复制', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    const onButtonClick = vi.fn();
    render(
      <Wrapper>
        <CopyIcon text="from-button" onCopy={onCopy}>
          <Button onClick={onButtonClick}>复制链接</Button>
        </CopyIcon>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '复制链接' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '复制' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '复制链接' }));
    expect(onButtonClick).toHaveBeenCalled();
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('from-button');
    });
    expect(onCopy).toHaveBeenCalled();
  });

  test('触发节点会被 span 包住', () => {
    const { container } = render(
      <Wrapper>
        <CopyIcon text="wrapped">
          <Button>复制链接</Button>
        </CopyIcon>
      </Wrapper>,
    );

    const trigger = container.querySelector('.antd-ui-copy-icon-trigger');
    expect(trigger?.tagName).toBe('SPAN');
    expect(trigger?.querySelector('button')?.textContent).toBe('复制链接');
  });

  test('禁用默认图标时不能复制', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    render(
      <Wrapper>
        <CopyIcon text="blocked-icon" disabled onCopy={onCopy} />
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '复制' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '复制' }));
    expect(writeText).not.toHaveBeenCalled();
    expect(onCopy).not.toHaveBeenCalled();
  });

  test('禁用时不能复制', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    render(
      <Wrapper>
        <CopyIcon text="blocked" disabled onCopy={onCopy}>
          <Button>复制链接</Button>
        </CopyIcon>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '复制链接' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '复制链接' }));
    expect(writeText).not.toHaveBeenCalled();
    expect(onCopy).not.toHaveBeenCalled();
  });

  test('点击控件不会冒泡到外层', async () => {
    const user = userEvent.setup();
    mockClipboard();
    const onClick = vi.fn();
    render(
      <Wrapper>
        <div onClick={onClick}>
          <CopyIcon text="bubble">
            <Button>复制链接</Button>
          </CopyIcon>
        </div>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制链接' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  test('H5 带上 mobile class', () => {
    const { container } = render(
      <Wrapper isMobile>
        <CopyIcon text="mobile" />
      </Wrapper>,
    );

    expect(container.querySelector('.antd-ui-copy-icon-mobile')).toBeTruthy();
  });

  test('H5 默认复制成功后 toast', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper isMobile>
        <CopyIcon text="mobile-toast" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('mobile-toast');
    });
    await waitFor(() => {
      expect(document.getElementById('antd-ui-notice-mobile-toast')).toHaveTextContent(
        '复制成功',
      );
    });
    await waitFor(
      () => {
        expect(
          document
            .getElementById('antd-ui-notice-mobile-toast')
            ?.classList.contains('antd-ui-notice-toast-visible'),
        ).toBe(false);
      },
      { timeout: 1500 },
    );
  });

  test('H5 自定义 Button 复制成功后 toast', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper isMobile>
        <CopyIcon text="from-button-toast">
          <Button>复制链接</Button>
        </CopyIcon>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制链接' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('from-button-toast');
    });
    await waitFor(() => {
      expect(document.getElementById('antd-ui-notice-mobile-toast')).toHaveTextContent(
        '复制成功',
      );
    });
  });

  test('H5 默认长按展示 tooltip，且不触发复制', async () => {
    const writeText = mockClipboard();
    render(
      <Wrapper isMobile>
        <CopyIcon text="mobile-longpress" />
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: '复制' });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await act(async () => {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 520);
      });
    });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('复制');

    fireEvent.pointerUp(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.click(button);
    expect(writeText).not.toHaveBeenCalled();
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeNull();
  });

  test('H5 longpress 短按复制后不出 toast', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper isMobile>
        <CopyIcon text="mobile-longpress-only" mobile="longpress" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('mobile-longpress-only');
    });
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeNull();
  });

  test('PC 复制成功后不出 H5 toast', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper>
        <CopyIcon text="pc-copy" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('pc-copy');
    });
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeNull();
  });

  test('默认悬停展示 tooltip', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <CopyIcon text="hover-tip" />
      </Wrapper>,
    );

    await user.hover(screen.getByRole('button', { name: '复制' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('复制');
  });

  test('tooltip 为 false 时不展示 tooltip，仍可复制', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper>
        <CopyIcon text="tooltip-off" tooltip={false} />
      </Wrapper>,
    );

    await user.hover(screen.getByRole('button', { name: '复制' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('tooltip-off');
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  test('H5 关闭 tooltip 后复制成功不出 toast', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper isMobile>
        <CopyIcon text="mobile-tooltip-off" tooltip={false} />
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: '复制' });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await act(async () => {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 520);
      });
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.click(button);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('mobile-tooltip-off');
    });
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeNull();
  });

  test('duration 统一控制打勾时长', async () => {
    const user = userEvent.setup();
    mockClipboard();
    render(
      <Wrapper>
        <CopyIcon text="short-duration" duration={200} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    expect(screen.getByRole('button', { name: '复制成功' })).toBeInTheDocument();
    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument();
      },
      { timeout: 450 },
    );
  });

  test('未传 text 时点击不会复制空串', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    render(
      <Wrapper>
        <CopyIcon onCopy={onCopy} />
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: '复制' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '复制' }));
    expect(writeText).not.toHaveBeenCalled();
    expect(onCopy).not.toHaveBeenCalled();
  });

  test('tooltips 为 false 时仍可复制', async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    render(
      <Wrapper>
        <CopyIcon text="no-tooltip" tooltips={false} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('no-tooltip');
    });
  });
});

describe('i18n', () => {
  test('语言包键与母本一致', () => {
    const modules = import.meta.glob('../src/i18n/locales/*.ts', { eager: true });
    const expectedKeys = Object.keys(zh).sort();

    for (const [path, mod] of Object.entries(modules)) {
      const pack = path.endsWith('zh-cn.ts')
        ? (mod as { zh: typeof zh }).zh
        : path.endsWith('en-us.ts')
          ? (mod as { en: typeof zh }).en
          : (mod as { default: typeof zh }).default;
      expect(Object.keys(pack).sort(), path).toEqual(expectedKeys);
    }
  });
});
