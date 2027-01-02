import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveTabs } from '../src/index';

const items = [
  { key: 'apple', label: '苹果', children: '苹果内容' },
  { key: 'banana', label: '香蕉', children: '香蕉内容' },
  { key: 'orange', label: '橙子', children: '橙子内容', disabled: true },
  { key: 'grape', label: '葡萄', children: '葡萄内容' },
];

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

function swipe(node: Element, fromX: number, toX: number) {
  fireEvent.pointerDown(node, {
    pointerId: 1,
    pointerType: 'touch',
    clientX: fromX,
    clientY: 40,
    button: 0,
  });
  fireEvent.pointerUp(window, {
    pointerId: 1,
    pointerType: 'touch',
    clientX: toX,
    clientY: 42,
    button: 0,
  });
}

describe('AdaptiveTabs', () => {
  test('PC 点击标签切换内容', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AdaptiveTabs items={items} />
      </Wrapper>,
    );

    expect(screen.getByText('苹果内容')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: '香蕉' }));
    expect(screen.getByText('香蕉内容')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-tabs-mobile')).toBeNull();
    expect(document.querySelector('.antd-ui-adaptive-tabs.ant-tabs')).not.toBeNull();
  });

  test('PC 普通模式标签之间不留间隙，改由 padding 拉开', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTabs items={items} />
      </Wrapper>,
    );

    const tabs = container.querySelectorAll('.ant-tabs-tab');
    expect(tabs.length).toBeGreaterThan(1);
    expect(document.getElementById('antd-ui-adaptive-tabs-style')?.textContent).toContain(
      'margin: 0 !important',
    );
    expect(getComputedStyle(tabs[1]!).marginLeft).toBe('0px');
    expect(getComputedStyle(tabs[0]!).paddingInlineStart).not.toBe('0px');
  });

  test('PC 卡片模式保留标签间隙', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTabs type="card" items={items} />
      </Wrapper>,
    );

    const tabs = container.querySelectorAll('.ant-tabs-tab');
    expect(tabs.length).toBeGreaterThan(1);
    expect(getComputedStyle(tabs[1]!).marginLeft).not.toBe('0px');
  });

  test('PC 未指定激活项时与 antd 一样选中第一个标签', () => {
    render(
      <Wrapper>
        <AdaptiveTabs
          items={[
            { key: 'disabled', label: '禁用', children: '禁用内容', disabled: true },
            { key: 'ready', label: '可用', children: '可用内容' },
          ]}
        />
      </Wrapper>,
    );

    expect(screen.getByRole('tab', { name: '禁用' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('H5 跟随全局字号，并允许内容区滑动切换', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} onChange={onChange} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-tabs-large')).toBeNull();
    expect(container.querySelector('.antd-ui-adaptive-tabs-mobile')).not.toBeNull();
    expect(getComputedStyle(container.querySelector('.ant-tabs-tab')!).fontSize).toBe(
      '16px',
    );

    const tabs = container.querySelectorAll('.ant-tabs-tab');
    expect(tabs.length).toBeGreaterThan(1);
    expect(document.getElementById('antd-ui-adaptive-tabs-style')?.textContent).toContain(
      'margin: 0 !important',
    );
    expect(getComputedStyle(tabs[1]!).marginLeft).toBe('0px');
    expect(getComputedStyle(tabs[0]!).paddingInlineStart).not.toBe('0px');
    expect(document.getElementById('antd-ui-adaptive-tabs-style')?.textContent).toContain(
      'padding-top: var(--antd-ui-adaptive-tabs-tab-padding-block, 8px) !important',
    );
    const paddingBlock = getComputedStyle(tabs[0]!.closest('.antd-ui-adaptive-tabs')!)
      .getPropertyValue('--antd-ui-adaptive-tabs-tab-padding-block')
      .trim();
    expect(paddingBlock).not.toBe('');
    expect(getComputedStyle(tabs[0]!).paddingTop).toBe(paddingBlock);
    expect(getComputedStyle(tabs[0]!).paddingBottom).toBe(paddingBlock);

    const holder =
      container.querySelector('.ant-tabs-body-holder') ??
      container.querySelector('.ant-tabs-content-holder');
    expect(holder).not.toBeNull();
    swipe(holder!, 180, 80);
    expect(onChange).toHaveBeenCalledWith('banana');
    expect(screen.getByText('香蕉内容')).toBeInTheDocument();
  });

  test('H5 滑动会跳过禁用标签', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} defaultActiveKey="banana" onChange={onChange} />
      </Wrapper>,
    );

    const holder =
      container.querySelector('.ant-tabs-body-holder') ??
      container.querySelector('.ant-tabs-content-holder');
    swipe(holder!, 180, 80);
    expect(onChange).toHaveBeenCalledWith('grape');
    expect(screen.getByText('葡萄内容')).toBeInTheDocument();
  });

  test('H5 纵向滑动不切换标签', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} onChange={onChange} />
      </Wrapper>,
    );

    const holder =
      container.querySelector('.ant-tabs-body-holder') ??
      container.querySelector('.ant-tabs-content-holder');
    fireEvent.pointerDown(holder!, {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 120,
      clientY: 20,
      button: 0,
    });
    fireEvent.pointerUp(window, {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 118,
      clientY: 120,
      button: 0,
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('苹果内容')).toBeInTheDocument();
  });

  test('swipeable 为 false 时 H5 不滑动切换', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} swipeable={false} onChange={onChange} />
      </Wrapper>,
    );

    const holder =
      container.querySelector('.ant-tabs-body-holder') ??
      container.querySelector('.ant-tabs-content-holder');
    swipe(holder!, 180, 80);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('H5 保留左侧标签栏', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs tabPlacement="start" items={items} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-tabs-left')).not.toBeNull();
  });

  test('PC 保留左侧标签栏', () => {
    const { container } = render(
      <Wrapper>
        <AdaptiveTabs tabPlacement="start" items={items} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-tabs-left')).not.toBeNull();
  });

  test('受控模式滑动后把新 key 交给外部', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} activeKey="apple" onChange={onChange} />
      </Wrapper>,
    );

    const holder =
      container.querySelector('.ant-tabs-body-holder') ??
      container.querySelector('.ant-tabs-content-holder');
    swipe(holder!, 180, 80);
    expect(onChange).toHaveBeenCalledWith('banana');
    expect(screen.getByText('苹果内容')).toBeInTheDocument();

    rerender(
      <Wrapper isMobile>
        <AdaptiveTabs items={items} activeKey="banana" onChange={onChange} />
      </Wrapper>,
    );
    expect(screen.getByText('香蕉内容')).toBeInTheDocument();
  });

  test('嵌套标签页滑动只切换内层', () => {
    const outerChange = vi.fn();
    const innerChange = vi.fn();
    const { container } = render(
      <Wrapper isMobile>
        <AdaptiveTabs
          onChange={outerChange}
          items={[
            {
              key: 'outer-a',
              label: '外层甲',
              children: (
                <AdaptiveTabs
                  onChange={innerChange}
                  items={[
                    { key: 'inner-a', label: '内层甲', children: '内层甲内容' },
                    { key: 'inner-b', label: '内层乙', children: '内层乙内容' },
                  ]}
                />
              ),
            },
            { key: 'outer-b', label: '外层乙', children: '外层乙内容' },
          ]}
        />
      </Wrapper>,
    );

    const inner = container.querySelectorAll('.antd-ui-adaptive-tabs')[1];
    const holder =
      inner?.querySelector(':scope > .ant-tabs-body-holder') ??
      inner?.querySelector(':scope > .ant-tabs-content-holder');
    expect(holder).not.toBeNull();
    swipe(holder!, 180, 80);
    expect(innerChange).toHaveBeenCalledWith('inner-b');
    expect(outerChange).not.toHaveBeenCalled();
    expect(screen.getByText('内层乙内容')).toBeInTheDocument();
  });

  test('标签栏溢出时点击标签会滚到中间', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    const original = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const overflowItems = Array.from({ length: 8 }, (_, index) => ({
      key: `city-${index + 1}`,
      label: `城市 ${index + 1}`,
      children: `城市 ${index + 1} 内容`,
    }));

    try {
      const { container } = render(
        <Wrapper isMobile>
          <AdaptiveTabs items={overflowItems} />
        </Wrapper>,
      );

      const wrap = container.querySelector<HTMLElement>('.ant-tabs-nav-wrap');
      expect(wrap).not.toBeNull();
      Object.defineProperty(wrap!, 'scrollWidth', {
        configurable: true,
        value: 800,
      });
      Object.defineProperty(wrap!, 'clientWidth', {
        configurable: true,
        value: 320,
      });
      expect(
        document.getElementById('antd-ui-adaptive-tabs-style')?.textContent,
      ).toContain('overflow-x: auto');

      scrollIntoView.mockClear();
      await user.click(screen.getByRole('tab', { name: '城市 4' }));
      await vi.waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalled();
      });
      expect(scrollIntoView.mock.calls.at(-1)?.[0]).toEqual({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
      expect(screen.getByText('城市 4 内容')).toBeInTheDocument();
    } finally {
      HTMLElement.prototype.scrollIntoView = original;
    }
  });
});
