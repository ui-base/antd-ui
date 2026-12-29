import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { AdaptiveTooltip } from '../src/index';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

async function wait(ms: number) {
  await act(async () => {
    await new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  });
}

afterEach(() => {
  document.getElementById('antd-ui-notice-mobile-toast')?.remove();
});

describe('AdaptiveTooltip', () => {
  test('PC 悬停展示 Tooltip', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AdaptiveTooltip title="订单说明" mobile="longpress">
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.hover(screen.getByRole('button', { name: /目\s*标/ }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('订单说明');
  });

  test('H5 长按后展示 Tooltip，并拦截随后的点击', async () => {
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="长按说明" mobile="longpress">
          <Button onClick={onClick}>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await wait(520);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('长按说明');

    fireEvent.pointerUp(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('H5 短按不展示 Tooltip，点击仍会触发', async () => {
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="长按说明" mobile="longpress">
          <Button onClick={onClick}>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.pointerUp(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  test('H5 按下时不捕获指针，外层包裹里的按钮可以点击', () => {
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="长按说明" mobile="longpress">
          <span>
            <Button onClick={onClick}>目标</Button>
          </span>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    const capture = vi.fn();
    button.parentElement!.setPointerCapture = capture;
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'mouse' });
    fireEvent.pointerUp(button, { button: 0, pointerId: 1, pointerType: 'mouse' });
    fireEvent.click(button);
    expect(capture).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('H5 长按后在节点外松开，提示仍会关闭', async () => {
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="长按说明" mobile="longpress" duration={200}>
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await wait(520);
    expect(button).toHaveClass('ant-tooltip-open');

    fireEvent.pointerUp(document.body, { button: 0, pointerId: 1, pointerType: 'touch' });
    await waitFor(() => {
      expect(button).not.toHaveClass('ant-tooltip-open');
    });
  });

  test('H5 toast 模式点击后展示 toast，并保留原点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="toast 说明" mobile="toast">
          <Button onClick={onClick}>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: /目\s*标/ }));
    expect(onClick).toHaveBeenCalled();
    await waitFor(() => {
      expect(document.getElementById('antd-ui-notice-mobile-toast')).toHaveTextContent(
        'toast 说明',
      );
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  test('H5 press 按下后展示 Tooltip，点击仍会触发，并在 duration 后关闭', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="按下说明" mobile="press" duration={300}>
          <Button onClick={onClick}>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    await user.click(button);
    expect(onClick).toHaveBeenCalled();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('按下说明');
    await waitFor(
      () => {
        expect(button).not.toHaveClass('ant-tooltip-open');
      },
      { timeout: 800 },
    );
  });

  test('duration 控制长按松开后的关闭时间', async () => {
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="长按说明" mobile="longpress" duration={300}>
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    const button = screen.getByRole('button', { name: /目\s*标/ });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await wait(520);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('长按说明');

    fireEvent.pointerUp(button, { button: 0, pointerId: 1, pointerType: 'touch' });
    await waitFor(
      () => {
        expect(button).not.toHaveClass('ant-tooltip-open');
      },
      { timeout: 800 },
    );
  });

  test('duration 控制 toast 关闭时间', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="toast 说明" mobile="toast" duration={300}>
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: /目\s*标/ }));
    await waitFor(() => {
      expect(document.getElementById('antd-ui-notice-mobile-toast')).toHaveTextContent(
        'toast 说明',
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
      { timeout: 800 },
    );
  });

  test('H5 hidden 不展示提示，点击仍会触发', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveTooltip title="隐藏说明" mobile="hidden">
          <Button onClick={onClick}>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: /目\s*标/ }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeNull();
  });

  test('PC 忽略 hidden，仍悬停展示 Tooltip', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AdaptiveTooltip title="桌面说明" mobile="hidden">
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.hover(screen.getByRole('button', { name: /目\s*标/ }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('桌面说明');
  });

  test('PC 忽略 press，仍悬停展示 Tooltip', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AdaptiveTooltip title="桌面说明" mobile="press">
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    await user.hover(screen.getByRole('button', { name: /目\s*标/ }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('桌面说明');
  });

  test('title 为空时只渲染 children', () => {
    render(
      <Wrapper>
        <AdaptiveTooltip mobile="longpress">
          <Button>目标</Button>
        </AdaptiveTooltip>
      </Wrapper>,
    );

    expect(screen.getByRole('button', { name: /目\s*标/ })).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
