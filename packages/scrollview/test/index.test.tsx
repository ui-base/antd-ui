import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { act, fireEvent, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { refreshClassicScrollbarForTests } from '../src/classic-scrollbar';
import { ScrollView } from '../src/index';

function Wrapper(props: {
  children: ReactNode;
  isMobile?: boolean;
  showScrollbar?: 'system' | 'always' | 'overlay';
}) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider
        isMobile={props.isMobile ?? false}
        components={
          props.showScrollbar == null
            ? undefined
            : { ScrollView: { showScrollbar: props.showScrollbar } }
        }
      >
        {props.children}
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

function stubViewport(
  viewport: HTMLElement,
  size: {
    clientHeight: number;
    clientWidth: number;
    scrollHeight: number;
    scrollWidth: number;
  },
) {
  let scrollTop = 0;
  let scrollLeft = 0;
  Object.defineProperties(viewport, {
    clientHeight: { configurable: true, get: () => size.clientHeight },
    clientWidth: { configurable: true, get: () => size.clientWidth },
    scrollHeight: { configurable: true, get: () => size.scrollHeight },
    scrollWidth: { configurable: true, get: () => size.scrollWidth },
    scrollTop: {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
    },
    scrollLeft: {
      configurable: true,
      get: () => scrollLeft,
      set: (value: number) => {
        scrollLeft = value;
      },
    },
  });
}

function stubProbeSize(size: {
  outerWidth: number;
  outerHeight: number;
  innerWidth: number;
  innerHeight: number;
}) {
  const outer = document.querySelector(
    '[data-antd-ui-scrollbar-probe]',
  ) as HTMLElement | null;
  const inner = document.querySelector(
    '[data-antd-ui-scrollbar-probe-inner]',
  ) as HTMLElement | null;
  if (!outer || !inner) {
    throw new Error('缺少滚动条探测节点');
  }
  Object.defineProperties(outer, {
    offsetWidth: { configurable: true, get: () => size.outerWidth },
    offsetHeight: { configurable: true, get: () => size.outerHeight },
  });
  Object.defineProperties(inner, {
    offsetWidth: { configurable: true, get: () => size.innerWidth },
    offsetHeight: { configurable: true, get: () => size.innerHeight },
  });
}

describe('ScrollView', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.querySelector('[data-antd-ui-scrollbar-probe-host]')?.remove();
    act(() => {
      refreshClassicScrollbarForTests();
    });
  });

  test('默认包住内容，并写入滚动样式', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={160}>
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );

    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.style.maxHeight).toBe('160px');
    expect(container.querySelector('.antd-ui-scrollview-viewport')).toHaveTextContent(
      '列表内容',
    );
    expect(document.getElementById('antd-ui-scrollview-style')?.textContent).toContain(
      'scrollbar-width: none',
    );
    expect(document.getElementById('antd-ui-scrollview-style')?.textContent).toContain(
      '> .antd-ui-scrollview-bar-visible',
    );
  });

  test('system 时按系统滚动条是否占位置决定是否常显', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={160}>
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );
    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;

    stubProbeSize({
      outerWidth: 100,
      outerHeight: 100,
      innerWidth: 100,
      innerHeight: 100,
    });
    act(() => {
      refreshClassicScrollbarForTests();
    });
    expect(root.classList.contains('antd-ui-scrollview-active')).toBe(false);

    stubProbeSize({
      outerWidth: 100,
      outerHeight: 100,
      innerWidth: 85,
      innerHeight: 100,
    });
    act(() => {
      refreshClassicScrollbarForTests();
    });
    expect(root.classList.contains('antd-ui-scrollview-active')).toBe(true);
  });

  test('写明 always 时一直显示，不跟随系统滚动条占位', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={160} showScrollbar="always">
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );
    expect(
      container
        .querySelector('.antd-ui-scrollview')
        ?.classList.contains('antd-ui-scrollview-active'),
    ).toBe(true);
    expect(document.querySelector('[data-antd-ui-scrollbar-probe]')).toBeNull();
  });

  test('写明 overlay 时移入后显示滚动条，移出后收起', () => {
    vi.useFakeTimers();
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={160} showScrollbar="overlay">
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );
    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;
    expect(document.querySelector('[data-antd-ui-scrollbar-probe]')).toBeNull();
    expect(root.classList.contains('antd-ui-scrollview-active')).toBe(false);

    fireEvent.mouseEnter(root);
    expect(root.classList.contains('antd-ui-scrollview-active')).toBe(true);

    fireEvent.mouseLeave(root);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(root.classList.contains('antd-ui-scrollview-active')).toBe(false);
  });

  test('鼠标进入外层时，内层滚动条不跟着亮', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={160} showScrollbar="overlay">
          <ScrollView maxHeight={80} showScrollbar="overlay">
            <p>内层内容</p>
          </ScrollView>
        </ScrollView>
      </Wrapper>,
    );
    const roots = container.querySelectorAll('.antd-ui-scrollview');
    const outer = roots[0] as HTMLElement;
    const inner = roots[1] as HTMLElement;

    fireEvent.mouseEnter(outer);
    expect(outer.classList.contains('antd-ui-scrollview-active')).toBe(true);
    expect(inner.classList.contains('antd-ui-scrollview-active')).toBe(false);
  });

  test('跟随 ConfigProvider，组件上的值优先', () => {
    const { container, rerender } = render(
      <Wrapper showScrollbar="always">
        <ScrollView maxHeight={160}>
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );
    expect(
      container
        .querySelector('.antd-ui-scrollview')
        ?.classList.contains('antd-ui-scrollview-active'),
    ).toBe(true);
    expect(document.querySelector('[data-antd-ui-scrollbar-probe]')).toBeNull();

    rerender(
      <Wrapper showScrollbar="always">
        <ScrollView maxHeight={160} showScrollbar="system">
          <p>列表内容</p>
        </ScrollView>
      </Wrapper>,
    );
    stubProbeSize({
      outerWidth: 100,
      outerHeight: 100,
      innerWidth: 100,
      innerHeight: 100,
    });
    act(() => {
      refreshClassicScrollbarForTests();
    });
    expect(
      container
        .querySelector('.antd-ui-scrollview')
        ?.classList.contains('antd-ui-scrollview-active'),
    ).toBe(false);
  });

  test('内容超出后显示纵向滑块，滚动时更新位置', () => {
    const onScroll = vi.fn();
    const { container } = render(
      <Wrapper>
        <ScrollView maxHeight={100} onScroll={onScroll} showScrollbar="always">
          <p>长列表</p>
        </ScrollView>
      </Wrapper>,
    );

    const viewport = container.querySelector(
      '.antd-ui-scrollview-viewport',
    ) as HTMLElement;
    stubViewport(viewport, {
      clientHeight: 100,
      clientWidth: 200,
      scrollHeight: 400,
      scrollWidth: 200,
    });
    fireEvent.scroll(viewport);

    const thumb = container.querySelector(
      '.antd-ui-scrollview-bar-vertical .antd-ui-scrollview-thumb',
    ) as HTMLElement;
    expect(
      container
        .querySelector('.antd-ui-scrollview-bar-vertical')
        ?.classList.contains('antd-ui-scrollview-bar-visible'),
    ).toBe(true);
    expect(Number.parseFloat(thumb.style.height)).toBeGreaterThan(20);

    viewport.scrollTop = 150;
    fireEvent.scroll(viewport);
    expect(onScroll).toHaveBeenCalled();
    expect(thumb.style.transform).toMatch(/translateY\(/);
    expect(thumb.style.transform).not.toBe('translateY(0px)');
    expect(container.querySelector('.antd-ui-scrollview-both')).toBeNull();
  });

  test('点击纵向轨道会跳到对应位置', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView height={100} showScrollbar="always">
          <p>长列表</p>
        </ScrollView>
      </Wrapper>,
    );

    const viewport = container.querySelector(
      '.antd-ui-scrollview-viewport',
    ) as HTMLElement;
    stubViewport(viewport, {
      clientHeight: 100,
      clientWidth: 200,
      scrollHeight: 400,
      scrollWidth: 200,
    });
    fireEvent.scroll(viewport);

    const bar = container.querySelector(
      '.antd-ui-scrollview-bar-vertical',
    ) as HTMLElement;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 8,
      bottom: 100,
      width: 8,
      height: 100,
      toJSON() {
        return {};
      },
    });
    fireEvent.pointerDown(bar, { button: 0, clientY: 50, clientX: 4 });
    expect(viewport.scrollTop).toBeGreaterThan(0);
  });

  test('拖出区域后松开也会结束拖动', () => {
    const { container } = render(
      <Wrapper>
        <ScrollView height={100} showScrollbar="always">
          <p>长列表</p>
        </ScrollView>
      </Wrapper>,
    );

    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;
    const viewport = container.querySelector(
      '.antd-ui-scrollview-viewport',
    ) as HTMLElement;
    stubViewport(viewport, {
      clientHeight: 100,
      clientWidth: 200,
      scrollHeight: 400,
      scrollWidth: 200,
    });
    fireEvent.scroll(viewport);

    const bar = container.querySelector(
      '.antd-ui-scrollview-bar-vertical',
    ) as HTMLElement;
    const thumb = bar.querySelector('.antd-ui-scrollview-thumb') as HTMLElement;
    Object.defineProperty(bar, 'clientHeight', {
      configurable: true,
      get: () => 100,
    });
    fireEvent.pointerDown(thumb, {
      button: 0,
      pointerId: 1,
      clientY: 10,
      clientX: 4,
    });
    expect(root.classList.contains('antd-ui-scrollview-dragging')).toBe(true);

    fireEvent.pointerMove(window, { pointerId: 1, clientY: 50, clientX: 80 });
    expect(viewport.scrollTop).toBeGreaterThan(0);

    fireEvent.pointerUp(window, { pointerId: 1, clientY: 50, clientX: 80 });
    expect(root.classList.contains('antd-ui-scrollview-dragging')).toBe(false);

    const scrolled = viewport.scrollTop;
    fireEvent.pointerMove(window, { pointerId: 1, clientY: 90, clientX: 80 });
    expect(viewport.scrollTop).toBe(scrolled);
  });

  test('ConfigProvider 可统一滚动条粗细和颜色', () => {
    const { container } = render(
      <AntdConfigProvider locale={zhCN}>
        <ConfigProvider
          isMobile={false}
          components={{
            ScrollView: { thickness: 12, thumbColor: 'rgb(10, 20, 30)', thumbRadius: 2 },
          }}
        >
          <ScrollView maxHeight={160}>
            <p>列表内容</p>
          </ScrollView>
        </ConfigProvider>
      </AntdConfigProvider>,
    );

    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;
    expect(root.style.getPropertyValue('--antd-ui-scrollview-thickness')).toBe('12px');
    expect(root.style.getPropertyValue('--antd-ui-scrollview-thumb')).toBe(
      'rgb(10, 20, 30)',
    );
    expect(root.style.getPropertyValue('--antd-ui-scrollview-thumb-hover')).toBe(
      'rgb(10, 20, 30)',
    );
    expect(root.style.getPropertyValue('--antd-ui-scrollview-thumb-radius')).toBe('2px');
  });

  test('手机和平板上走原生滚动条，不渲染自定义轨道', () => {
    const { container } = render(
      <Wrapper isMobile>
        <ScrollView maxHeight={120} showScrollbar="always">
          <p>手机</p>
        </ScrollView>
      </Wrapper>,
    );

    const root = container.querySelector('.antd-ui-scrollview') as HTMLElement;
    expect(root.classList.contains('antd-ui-scrollview-mobile')).toBe(true);
    expect(root.classList.contains('antd-ui-scrollview-native')).toBe(true);
    expect(root.classList.contains('antd-ui-scrollview-viewport')).toBe(false);
    expect(root.querySelector('.antd-ui-scrollview-viewport')).toBeNull();
    expect(container.querySelector('.antd-ui-scrollview-bar')).toBeNull();
    expect(document.querySelector('[data-antd-ui-scrollbar-probe]')).toBeNull();
  });
});
