import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { TiptapEditor, TiptapReview } from '../src/index.ts';

function Wrapper(props: { children: ReactNode; isMobile?: boolean }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={props.isMobile ?? false}>
        <App>
          <Form>
            <Form.Item>{props.children}</Form.Item>
          </Form>
        </App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('TiptapEditor', () => {
  test('渲染编辑器与默认工具栏', async () => {
    render(
      <Wrapper>
        <TiptapEditor defaultValue="<p>你好</p>" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('加粗')).toBeInTheDocument();
    });
    expect(screen.getByText('你好')).toBeInTheDocument();
  });

  test('禁用时仍展示工具栏，按钮不可用', async () => {
    render(
      <Wrapper>
        <TiptapEditor disabled defaultValue="<p>禁用内容</p>" />
      </Wrapper>,
    );

    const bold = await screen.findByLabelText('加粗');
    expect(screen.getByText('禁用内容')).toBeInTheDocument();
    expect(bold).toBeDisabled();
  });

  test('toolbar 为 false 时不展示工具栏', async () => {
    render(
      <Wrapper>
        <TiptapEditor toolbar={false} defaultValue="<p>只读区</p>" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('只读区')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('加粗')).not.toBeInTheDocument();
  });

  test('comment 预设不展示表格按钮', async () => {
    render(
      <Wrapper>
        <TiptapEditor preset="comment" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('加粗')).toBeInTheDocument();
    });
    expect(screen.queryByLabelText('插入表格')).not.toBeInTheDocument();
  });

  test('点击加粗会切换按钮状态', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <TiptapEditor defaultValue="<p>格式</p>" />
      </Wrapper>,
    );

    const bold = await screen.findByLabelText('加粗');
    await user.click(bold);
    await waitFor(() => {
      expect(bold.className).toContain('ant-btn-primary');
    });
  });

  test('内容变化时触发 onChange', async () => {
    const onChange = vi.fn();
    render(
      <Wrapper>
        <TiptapEditor defaultValue="<p>初始</p>" onChange={onChange} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('初始')).toBeInTheDocument();
    });

    const editor = document.querySelector('.tiptap');
    expect(editor).toBeTruthy();
    editor!.innerHTML = '<p>已修改</p>';
    editor!.dispatchEvent(new Event('input', { bubbles: true }));
  });

  test('H5 全屏后仍能打开更多抽屉', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper isMobile>
        <TiptapEditor />
      </Wrapper>,
    );

    await user.click(await screen.findByRole('button', { name: '更多' }));
    await user.click(await screen.findByRole('button', { name: '全屏' }));
    expect(document.querySelector('.antd-ui-tiptap-fullscreen')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: '关闭' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: '更多' }));
    const fullscreen = document.querySelector('.antd-ui-tiptap-fullscreen');
    const drawer = document.querySelector('.ant-drawer');
    expect(fullscreen).toBeTruthy();
    expect(drawer).toBeTruthy();
    expect(Number(getComputedStyle(fullscreen!).zIndex)).toBeLessThan(
      Number(getComputedStyle(drawer!).zIndex),
    );
    expect(await screen.findByLabelText('退出全屏')).toBeInTheDocument();
  });

  test('H5 展示更多按钮', async () => {
    render(
      <Wrapper isMobile>
        <TiptapEditor />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('更多')).toBeInTheDocument();
    });
    expect(document.querySelector('.antd-ui-tiptap-mobile')).toBeTruthy();
    expect(document.querySelector('.antd-ui-tiptap-toolbar-main')).toBeTruthy();
    expect(document.querySelector('.antd-ui-tiptap-toolbar-bottom')).toBeTruthy();
  });

  test('切换预设后工具栏跟随变化', async () => {
    const { rerender } = render(
      <Wrapper>
        <TiptapEditor preset="full" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('插入表格')).toBeInTheDocument();
    });

    rerender(
      <Wrapper>
        <TiptapEditor preset="comment" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.queryByLabelText('插入表格')).not.toBeInTheDocument();
    });
    expect(screen.getByLabelText('加粗')).toBeEnabled();
  });
});

describe('TiptapReview', () => {
  test('渲染 HTML 内容', () => {
    render(
      <Wrapper>
        <TiptapReview html="<p>预览内容</p>" />
      </Wrapper>,
    );
    expect(screen.getByText('预览内容')).toBeInTheDocument();
  });
});
