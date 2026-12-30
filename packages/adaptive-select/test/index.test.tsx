import { ConfigProvider } from '@antd-ui/config-provider';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { AdaptiveSelect } from '../src/index';
import { flattenOptions } from '../src/options';

const options = [
  { value: 'apple', label: '苹果' },
  { value: 'banana', label: '香蕉' },
  { value: 'orange', label: '橙子' },
];

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('flattenOptions', () => {
  test('展开分组选项', () => {
    expect(
      flattenOptions([
        {
          label: '水果',
          options: [{ value: 'apple', label: '苹果' }],
        },
      ]),
    ).toEqual([
      {
        value: 'apple',
        label: '苹果',
        disabled: false,
        searchText: '苹果',
      },
    ]);
  });
});

describe('AdaptiveSelect', () => {
  test('默认不超过父元素宽度', () => {
    const { container } = render(
      <Wrapper isMobile={false}>
        <div style={{ width: 200 }}>
          <AdaptiveSelect
            mode="multiple"
            options={options}
            placeholder="请选择"
            style={{ width: 320 }}
          />
        </div>
      </Wrapper>,
    );

    const select = container.querySelector<HTMLElement>('.ant-select');
    expect(select?.style.maxWidth).toBe('100%');
    expect(select?.style.width).toBe('320px');
  });

  test('桌面端仍使用 antd 下拉', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <AdaptiveSelect options={options} placeholder="请选择" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('苹果')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-select-drawer')).toBeNull();
  });

  test('桌面端选中项右侧显示打勾', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <AdaptiveSelect options={options} defaultValue="apple" placeholder="请选择" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    const selected = document.querySelector('.ant-select-item-option-selected');
    expect(selected?.textContent).toContain('苹果');
    expect(selected?.querySelector('.ant-select-item-option-state svg')).toBeTruthy();
    expect(
      document
        .querySelector('.ant-select-item-option[title="香蕉"]')
        ?.querySelector('.ant-select-item-option-state svg'),
    ).toBeNull();
  });

  test('移动端打开底部列表，确认后提交', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect
          options={options}
          defaultValue="apple"
          placeholder="请选择"
          onChange={onChange}
        />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('button', { name: '确定' })).toBeInTheDocument();
    expect(
      document.querySelector('.antd-ui-adaptive-select-overlay-title')?.textContent,
    ).toBe('请选择');
    expect(document.querySelector('.antd-ui-adaptive-select-list')).toBeTruthy();
    expect(
      document.querySelector(
        '[aria-selected="true"] .antd-ui-adaptive-select-list-item-state svg',
      ),
    ).toBeTruthy();

    await user.click(screen.getByRole('option', { name: '香蕉' }));
    expect(screen.getByRole('option', { name: '香蕉' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalledWith('banana', expect.anything());
  });

  test('列表样式使用 border-box，并拦住滚动穿透', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect options={options} placeholder="请选择" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    const css =
      document.getElementById('antd-ui-adaptive-select-style')?.textContent ?? '';
    const drawerCss =
      document.getElementById('antd-ui-adaptive-select-overlay-style')?.textContent ?? '';
    const bodyStyle =
      document
        .querySelector('.antd-ui-adaptive-select-drawer .ant-drawer-body')
        ?.getAttribute('style') ?? '';
    expect(css).toContain('box-sizing: border-box');
    expect(css).toContain('box-sizing: content-box');
    expect(drawerCss).toContain('safe-area-inset-bottom');
    expect(drawerCss).toContain('safe-area-inset-top');
    expect(drawerCss).toContain('70dvh');
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('70dvh');
    expect(css).toContain('overscroll-behavior: contain');
    expect(css).toContain('max-height: 50vh');
    expect(css).toContain('max-height: 50dvh');
    expect(css).toContain('.antd-ui-adaptive-select-list-item-state');
    expect(css).toContain(
      '.antd-ui-adaptive-select-list-item:active:not(.is-active):not(.is-disabled)',
    );
    expect(css).toContain(
      '.antd-ui-adaptive-select-list-item.is-active:active:not(.is-disabled)',
    );
    expect(css).not.toContain('option-selected-hover-bg');
    expect(bodyStyle).not.toContain('padding: 0');
    expect(bodyStyle).toContain('--antd-ui-adaptive-select-color-text');
    expect(bodyStyle).toContain('--antd-ui-adaptive-select-color-bg');
    expect(bodyStyle).toContain('--antd-ui-adaptive-select-option-height: 52px');
    expect(getComputedStyle(document.body).overflowY).toBe('hidden');
    expect(document.body.style.position).toBe('');
    expect(
      document.querySelector<HTMLElement>('.ant-drawer-content-wrapper')?.style.height,
    ).toBe('auto');
  });

  test('打开列表时滚到已选选项', async () => {
    const user = userEvent.setup();
    const languages = Array.from({ length: 30 }, (_, index) => ({
      value: `lang-${index}`,
      label: `语言 ${index}`,
    }));
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const originalClientHeight = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'clientHeight',
    );

    HTMLElement.prototype.getBoundingClientRect = function () {
      if (this.classList.contains('antd-ui-adaptive-select-list')) {
        return {
          top: 0,
          bottom: 200,
          height: 200,
          left: 0,
          right: 100,
          width: 100,
          x: 0,
          y: 0,
          toJSON() {},
        };
      }
      if (this.getAttribute('aria-selected') === 'true') {
        return {
          top: 800,
          bottom: 840,
          height: 40,
          left: 0,
          right: 100,
          width: 100,
          x: 0,
          y: 800,
          toJSON() {},
        };
      }
      return originalRect.call(this);
    };
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return this.classList.contains('antd-ui-adaptive-select-list') ? 200 : 0;
      },
    });

    try {
      render(
        <Wrapper isMobile>
          <AdaptiveSelect value="lang-24" options={languages} placeholder="请选择" />
        </Wrapper>,
      );

      await user.click(screen.getByRole('combobox'));
      const list = document.querySelector<HTMLDivElement>(
        '.antd-ui-adaptive-select-list',
      );
      expect(list?.querySelector('[aria-selected="true"]')?.textContent).toContain(
        '语言 24',
      );
      expect(list?.scrollTop).toBe(720);
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
      if (originalClientHeight) {
        Object.defineProperty(
          HTMLElement.prototype,
          'clientHeight',
          originalClientHeight,
        );
      }
    }
  });

  test('移动端搜索时过滤列表选项', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect showSearch options={options} placeholder="请选择" />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    expect(document.querySelector('.antd-ui-adaptive-select-list')).toBeTruthy();
    await user.type(screen.getByPlaceholderText('请选择'), '香');
    expect(screen.getByRole('option', { name: '香蕉' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: '苹果' })).toBeNull();

    await user.clear(screen.getByPlaceholderText('请选择'));
    await user.type(screen.getByPlaceholderText('请选择'), '没有这个水果');
    expect(screen.getByText('暂无数据')).toBeInTheDocument();
    expect(
      document.getElementById('antd-ui-adaptive-select-style')?.textContent ?? '',
    ).toContain('.antd-ui-adaptive-select-empty');
  });

  test('移动端 maxCount 会限制多选数量', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect
          mode="multiple"
          maxCount={1}
          options={options}
          placeholder="请选择"
          onChange={onChange}
        />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: '苹果' }));
    await user.click(screen.getByRole('option', { name: '香蕉' }));
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalledWith(['apple'], expect.anything());
  });

  test('移动端 tags 可创建并提交新标签', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect
          mode="tags"
          options={options}
          placeholder="请选择"
          onChange={onChange}
        />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    await user.type(screen.getByPlaceholderText('请选择'), '葡萄');
    await user.click(screen.getByRole('button', { name: '葡萄' }));
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalledWith(['葡萄'], expect.anything());
  });

  test('桌面端把 title 交给 Select，不消费 mobileDrawer', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile={false}>
        <AdaptiveSelect
          title="原生标题"
          mobileDrawer={{ title: '选择水果' }}
          options={options}
          placeholder="请选择"
        />
      </Wrapper>,
    );

    expect(document.querySelector('.ant-select')?.getAttribute('title')).toBe('原生标题');
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('苹果')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-adaptive-select-drawer')).toBeNull();
  });

  test('移动端通过 mobileDrawer 覆盖抽屉文案和高度', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <AdaptiveSelect
          options={options}
          placeholder="请选择"
          mobileDrawer={{
            title: '挑一个水果',
            okText: '就这个',
            cancelText: '先不选',
            maxHeight: '50dvh',
          }}
        />
      </Wrapper>,
    );

    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('挑一个水果')).toBeInTheDocument();
    expect(
      document.querySelector('.antd-ui-adaptive-select-overlay-title')?.textContent,
    ).toBe('挑一个水果');
    expect(screen.getByRole('button', { name: '就这个' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '先不选' })).toBeInTheDocument();
    expect(
      document
        .querySelector<HTMLElement>('.ant-drawer-content-wrapper')
        ?.getAttribute('style') ?? '',
    ).toContain('50dvh');
  });
});
