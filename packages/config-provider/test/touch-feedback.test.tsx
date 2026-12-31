import {
  Alert,
  Anchor,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Cascader,
  Checkbox,
  Collapse,
  ColorPicker,
  ConfigProvider as AntdConfigProvider,
  DatePicker,
  Drawer,
  Dropdown,
  FloatButton,
  Input,
  InputNumber,
  Mentions,
  Menu,
  Modal,
  Pagination,
  Popconfirm,
  Popover,
  Radio,
  Rate,
  Segmented,
  Select,
  Slider,
  Splitter,
  Steps,
  Switch,
  theme,
  Table,
  Tabs,
  Tag,
  TimePicker,
  Tooltip,
  Transfer,
  Tree,
  TreeSelect,
  Typography,
  Upload,
} from 'antd';
import { act, render, screen, waitFor } from '@testing-library/react';
import { useContext } from 'react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ConfigProvider } from '../src/index';
import {
  ACTIVE_DISABLED_GUARD,
  HOVER_GUARD,
  rewriteHoverCssObject,
  rewriteHoverCssText,
  rewriteHoverSelector,
  MOBILE_CLASS,
  TOUCH_SELECTOR,
} from '../src/touch-hover';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider>
      <ConfigProvider isMobile={props.isMobile}>{props.children}</ConfigProvider>
    </AntdConfigProvider>
  );
}

function readStyleText(): string {
  return [...document.querySelectorAll('style')]
    .map((style) => style.textContent ?? '')
    .join('\n');
}

function hoverSelectorParts(css: string): string[] {
  return (css.match(/[^{}]+\{/g) ?? [])
    .map((rule) => rule.slice(0, -1).trim())
    .flatMap((selector) => selector.split(',').map((part) => part.trim()))
    .filter((part) => part.includes(':hover'));
}

afterEach(() => {
  document.documentElement.classList.remove(MOBILE_CLASS);
});

describe('rewriteHoverSelector', () => {
  test('hover 选择器只在非触屏模式生效，触屏下改到按下态', () => {
    expect(rewriteHoverSelector('.ant-btn:hover')).toBe(
      `${HOVER_GUARD} .ant-btn:hover, ${TOUCH_SELECTOR} .ant-btn:active${ACTIVE_DISABLED_GUARD}`,
    );
    expect(rewriteHoverSelector('&:hover')).toBe(
      `${HOVER_GUARD} &:hover, ${TOUCH_SELECTOR} &:active${ACTIVE_DISABLED_GUARD}`,
    );
    expect(rewriteHoverSelector('.a:hover, :is(.b, .c):hover')).toBe(
      `${HOVER_GUARD} .a:hover, ${TOUCH_SELECTOR} .a:active${ACTIVE_DISABLED_GUARD}, ${HOVER_GUARD} :is(.b, .c):hover, ${TOUCH_SELECTOR} :is(.b, .c):active${ACTIVE_DISABLED_GUARD}`,
    );
    expect(rewriteHoverSelector('.ant-btn')).toBe('.ant-btn');
  });

  test('触屏按下态跳过禁用元素，且不抬高选择器特异性', () => {
    expect(rewriteHoverSelector('a:hover')).toBe(
      `${HOVER_GUARD} a:hover, ${TOUCH_SELECTOR} a:active${ACTIVE_DISABLED_GUARD}`,
    );
    expect(HOVER_GUARD.startsWith(':where(')).toBe(true);
    expect(TOUCH_SELECTOR.startsWith(':where(')).toBe(true);
    expect(ACTIVE_DISABLED_GUARD.startsWith(':where(')).toBe(true);
    expect(ACTIVE_DISABLED_GUARD).toContain('[aria-disabled="true"]');
    expect(ACTIVE_DISABLED_GUARD).toContain('[class*="-disabled"]');
  });

  test('改写 cssinjs 嵌套 hover 选择器', () => {
    expect(
      rewriteHoverCssObject({ '&:hover': { color: 'red' }, 'color': 'blue' }),
    ).toEqual({
      [`${HOVER_GUARD} &:hover, ${TOUCH_SELECTOR} &:active${ACTIVE_DISABLED_GUARD}`]: {
        color: 'red',
      },
      color: 'blue',
    });
    expect(
      rewriteHoverCssObject({
        '.ant-segmented-item-disabled, .ant-segmented-item-disabled:hover, .ant-segmented-item-disabled:focus':
          { color: 'gray' },
      }),
    ).toEqual({
      [`.ant-segmented-item-disabled, ${HOVER_GUARD} & .ant-segmented-item-disabled:hover, ${TOUCH_SELECTOR} & .ant-segmented-item-disabled:active${ACTIVE_DISABLED_GUARD}, .ant-segmented-item-disabled:focus`]:
        { color: 'gray' },
    });
  });
});

describe('rewriteHoverCssText', () => {
  test('改写样式表里的 hover 选择器，并保留媒体查询与注释', () => {
    const css = `
/* keep */
.demo:hover { color: red; }
@media (hover: none) {
  .demo:hover { color: blue; }
}
.plain { content: ":hover"; }
`;
    const next = rewriteHoverCssText(css);
    expect(next).toContain('/* keep */');
    expect(next).toContain(`${HOVER_GUARD} .demo:hover`);
    expect(next).toContain(`${TOUCH_SELECTOR} .demo:active${ACTIVE_DISABLED_GUARD}`);
    expect(next).toContain('@media (hover: none)');
    expect(next).toContain('.plain { content: ":hover"; }');
    expect(rewriteHoverCssText(next)).toBe(next);
  });

  test('改写嵌套 hover，且不改动 keyframes', () => {
    const css = `
.card {
  color: black;
  &:hover { color: blue; }
}
@keyframes spin {
  from { opacity: 0; }
  to { opacity: 1; }
}
`;
    const next = rewriteHoverCssText(css);
    expect(next).toContain(`${HOVER_GUARD} &:hover`);
    expect(next).toContain('@keyframes spin');
    expect(next).toContain('from { opacity: 0; }');
  });
});

describe('触屏反馈', () => {
  test('包上后给页面加上基础样式', async () => {
    render(
      <Wrapper>
        <p>说明</p>
        <Button>保存</Button>
      </Wrapper>,
    );

    await waitFor(() => {
      expect(readStyleText()).toContain('-webkit-font-smoothing:antialiased');
    });
    expect(readStyleText()).toContain('-moz-osx-font-smoothing:grayscale');
    expect(readStyleText()).toMatch(
      /body\s*\{[^}]*-webkit-font-smoothing:\s*antialiased/,
    );
    expect(readStyleText()).toMatch(/p\s*\{[^}]*margin:\s*0/);
    expect(getComputedStyle(screen.getByText('说明')).marginTop).toBe('0px');
    expect(getComputedStyle(screen.getByText('说明')).marginBottom).toBe('0px');
  });

  test('移动端挂上 antd-ui-mobile，并注入反馈样式', async () => {
    render(
      <Wrapper isMobile>
        <Button>保存</Button>
      </Wrapper>,
    );

    await waitFor(() => {
      expect(document.documentElement.classList.contains(MOBILE_CLASS)).toBe(true);
      expect(MOBILE_CLASS).toBe('antd-ui-mobile');
    });
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('.ant-btn::after');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('outline: none !important');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('html.antd-ui-mobile *');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('-webkit-tap-highlight-color: rgba(0, 0, 0, 0)');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('-webkit-tap-highlight-color: transparent');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain(
      "a:active:not([disabled]):not([aria-disabled='true']):not([class*='-disabled'])",
    );
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain("[aria-selected='true']");
    expect(screen.getByRole('button', { name: /保\s*存/ })).toBeInTheDocument();
  });

  test('桌面端不挂 antd-ui-mobile', async () => {
    render(
      <Wrapper isMobile={false}>
        <Button>保存</Button>
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /保\s*存/ })).toBeInTheDocument();
    });
    expect(document.documentElement.classList.contains(MOBILE_CLASS)).toBe(false);
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).toContain('outline: none !important');
  });

  test('antd 组件的 hover 规则在写入前被改写', async () => {
    render(
      <Wrapper isMobile={false}>
        <Button>保存</Button>
        <Switch />
        <Segmented
          options={[
            { label: '日', value: 'day' },
            { label: '周', value: 'week', disabled: true },
          ]}
        />
        <Select open options={[{ value: 'a', label: '选项' }]} />
        <DatePicker open />
        <TimePicker open />
        <Checkbox>勾选</Checkbox>
        <Radio>单选</Radio>
        <Input />
        <InputNumber />
        <Mentions options={[{ value: 'a', label: '提及' }]} />
        <Cascader open options={[{ value: 'a', label: '级联' }]} />
        <TreeSelect open treeData={[{ title: '节点', value: '1' }]} />
        <Tree treeData={[{ title: '节点', key: '1' }]} />
        <Menu items={[{ key: '1', label: '菜单' }]} />
        <Tabs items={[{ key: '1', label: '页签', children: '内容' }]} />
        <Table
          pagination={false}
          dataSource={[{ key: '1', name: '行' }]}
          columns={[{ title: '名称', dataIndex: 'name', sorter: true }]}
        />
        <Pagination total={50} />
        <Dropdown open menu={{ items: [{ key: '1', label: '下拉' }] }}>
          <Button>下拉</Button>
        </Dropdown>
        <Upload />
        <Transfer
          dataSource={[{ key: '1', title: '一项' }]}
          render={(item) => item.title}
        />
        <Slider />
        <Rate />
        <Calendar fullscreen={false} />
        <Card hoverable>卡片</Card>
        <Collapse items={[{ key: '1', label: '折叠', children: '内容' }]} />
        <Breadcrumb items={[{ title: '首页', href: '#' }]} />
        <Anchor items={[{ key: '1', href: '#', title: '锚点' }]} />
        <Steps items={[{ title: '步骤' }]} />
        <Tag closable>标签</Tag>
        <Alert title="提示" closable />
        <Typography.Link href="#">链接</Typography.Link>
        <Modal open title="弹窗">
          内容
        </Modal>
        <Drawer open title="抽屉">
          内容
        </Drawer>
        <Tooltip open title="提示">
          <span>文字提示</span>
        </Tooltip>
        <Popover open content="气泡">
          <span>气泡卡片</span>
        </Popover>
        <Popconfirm open title="确认">
          <span>气泡确认</span>
        </Popconfirm>
        <FloatButton />
        <ColorPicker open />
        <Splitter>
          <Splitter.Panel>左</Splitter.Panel>
          <Splitter.Panel>右</Splitter.Panel>
        </Splitter>
      </Wrapper>,
    );
    // antd Menu 会在微任务里再更新一次。
    await act(async () => {});

    const hoverParts = hoverSelectorParts(readStyleText());
    expect(hoverParts.length).toBeGreaterThan(20);
    expect(hoverParts.every((part) => part.startsWith(HOVER_GUARD))).toBe(true);

    const joined = hoverParts.join('\n');
    for (const token of [
      'ant-btn',
      'ant-switch',
      'ant-segmented',
      'ant-select',
      'ant-picker',
      'ant-checkbox',
      'ant-menu',
      'ant-tabs',
      'ant-table',
      'ant-pagination',
      'ant-upload',
      'ant-modal',
    ]) {
      expect(joined).toContain(token);
    }

    const checkboxHover = hoverParts.filter((part) => part.includes('ant-checkbox'));
    expect(checkboxHover.length).toBeGreaterThan(0);
    expect(checkboxHover.every((part) => part.startsWith(`${HOVER_GUARD} `))).toBe(true);
    expect(readStyleText()).toContain(TOUCH_SELECTOR);
    expect(readStyleText()).toMatch(
      /:where\(html\.antd-ui-mobile\) [^{]*ant-picker-cell:active:where\(:not\(:disabled\):not\(\[disabled\]\):not\(\[aria-disabled="true"\]\):not\(\[class\*="-disabled"\]\)\)/,
    );
    expect(readStyleText()).toContain(':where(html');
    expect(
      document.getElementById('antd-ui-touch-feedback-style')?.textContent,
    ).not.toContain(':where(');
  });

  test('挂载前已在 head 的 style 也会改掉 hover', async () => {
    const style = document.createElement('style');
    style.id = 'antd-ui-preexist-hover-style';
    style.textContent = '.preexist-demo:hover { color: red; }';
    document.head.appendChild(style);

    render(
      <Wrapper isMobile>
        <Button>保存</Button>
      </Wrapper>,
    );

    await waitFor(() => {
      expect(style.textContent).toContain(`${HOVER_GUARD} .preexist-demo:hover`);
    });
    style.remove();
  });

  test('head 里后插入或改写的 style 也会改掉 hover', async () => {
    render(
      <Wrapper isMobile>
        <Button>保存</Button>
      </Wrapper>,
    );

    const style = document.createElement('style');
    style.id = 'antd-ui-late-hover-style';
    document.head.appendChild(style);
    style.textContent = '.late-demo:hover { color: red; }';

    await waitFor(() => {
      expect(style.textContent).toContain(`${HOVER_GUARD} .late-demo:hover`);
    });
    expect(style.textContent).toContain(
      `${TOUCH_SELECTOR} .late-demo:active${ACTIVE_DISABLED_GUARD}`,
    );

    style.textContent = '.late-demo-updated:hover { color: blue; }';
    await waitFor(() => {
      expect(style.textContent).toContain(`${HOVER_GUARD} .late-demo-updated:hover`);
    });

    style.remove();
  });

  test('嵌套时页面级副作用只跟随最外层', () => {
    const html = document.documentElement;
    const Probe = () => {
      const { token } = theme.useToken();
      const { wave } = useContext(AntdConfigProvider.ConfigContext);
      return <output>{`${token.controlHeight}/${wave?.disabled ? 'off' : 'on'}`}</output>;
    };
    const { rerender, unmount } = render(
      <ConfigProvider isMobile={false}>
        <ConfigProvider isMobile>
          <Probe />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(html).not.toHaveClass(MOBILE_CLASS);
    expect(html.style.fontSize).toBe('14px');
    expect(screen.getByRole('status')).toHaveTextContent('40/on');

    rerender(
      <ConfigProvider isMobile={false}>
        <ConfigProvider theme={{ token: { fontSize: 20 } }}>
          <Probe />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(html.style.fontSize).toBe('14px');

    rerender(
      <ConfigProvider isMobile>
        <ConfigProvider isMobile={false}>
          <Probe />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(html).toHaveClass(MOBILE_CLASS);
    expect(html.style.fontSize).toBe('16px');
    expect(screen.getByRole('status')).toHaveTextContent('/off');

    unmount();
    expect(html).not.toHaveClass(MOBILE_CLASS);
  });

  test('touchFeedback 只在最外层生效', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.getElementById('antd-ui-touch-feedback-style')?.remove();
    const style = document.createElement('style');
    style.textContent = '.switch-demo:hover { color: red; }';
    document.head.appendChild(style);
    const Probe = () => {
      const { wave } = useContext(AntdConfigProvider.ConfigContext);
      return <output>{wave?.disabled ? 'off' : 'on'}</output>;
    };
    const view = (outer: boolean) => (
      <ConfigProvider isMobile touchFeedback={outer}>
        <ConfigProvider touchFeedback={!outer}>
          <Probe />
        </ConfigProvider>
      </ConfigProvider>
    );

    const { rerender } = render(view(false));
    expect(document.getElementById('antd-ui-touch-feedback-style')).toBeNull();
    expect(style.textContent).not.toContain(HOVER_GUARD);
    expect(screen.getByRole('status')).toHaveTextContent('on');
    expect(document.documentElement).toHaveClass(MOBILE_CLASS);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('touchFeedback'));

    rerender(view(true));
    expect(document.getElementById('antd-ui-touch-feedback-style')).not.toBeNull();
    expect(style.textContent).toContain(HOVER_GUARD);
    expect(screen.getByRole('status')).toHaveTextContent('off');

    style.remove();
    warn.mockRestore();
  });
});
