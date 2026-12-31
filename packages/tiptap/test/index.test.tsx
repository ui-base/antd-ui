import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { TiptapEditor, TiptapReview } from '../src/index';
import zh from '../src/i18n/locales/zh-cn';
import type { TiptapEditorHandle } from '../src/types';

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

  test('自定义允许列表只展示列出的按钮', async () => {
    render(
      <Wrapper>
        <TiptapEditor toolbar={['bold', 'italic', 'divider', 'link']} />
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
    await act(async () => {
      editor!.innerHTML = '<p>已修改</p>';
      editor!.dispatchEvent(new Event('input', { bubbles: true }));
    });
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
    expect(document.querySelector('.antd-ui-tiptap-toolbar-bottom')).toBeFalsy();
    expect(screen.getByLabelText('斜体')).toBeInTheDocument();
    expect(screen.getByLabelText('下划线')).toBeInTheDocument();
    expect(screen.queryByLabelText('撤销')).not.toBeInTheDocument();
    const root = document.querySelector('.antd-ui-tiptap');
    const toolbar = document.querySelector('.antd-ui-tiptap-toolbar');
    const content = document.querySelector('.antd-ui-tiptap-content');
    expect(
      Boolean(
        toolbar &&
        content &&
        toolbar.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    const css = document.getElementById('antd-ui-tiptap-style')?.textContent ?? '';
    expect(css).toContain('safe-area-inset-top');
    expect(css).toContain('safe-area-inset-bottom');
    expect(css).not.toContain('antd-ui-tiptap-toolbar-fixed');
    expect(css).not.toContain('--antd-ui-tiptap-keyboard-inset');

    const editor = document.querySelector('.tiptap');
    expect(editor).toBeTruthy();
    await userEvent.click(editor!);
    expect(root?.contains(toolbar)).toBe(true);
    expect(getComputedStyle(toolbar!).position).not.toBe('fixed');
  });

  test('H5 长按工具栏按钮展示 tooltip，且不触发点击', async () => {
    render(
      <Wrapper isMobile>
        <TiptapEditor defaultValue="<p>格式</p>" />
      </Wrapper>,
    );

    const bold = await screen.findByLabelText('加粗');
    fireEvent.pointerDown(bold, { button: 0, pointerId: 1, pointerType: 'touch' });
    await act(async () => {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 520);
      });
    });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('加粗');

    fireEvent.pointerUp(bold, { button: 0, pointerId: 1, pointerType: 'touch' });
    fireEvent.click(bold);
    expect(bold).not.toHaveClass('ant-btn-primary');
  });

  test('H5 链接抽屉按钮纵向铺满', async () => {
    render(
      <Wrapper isMobile>
        <TiptapEditor />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('链接')).toBeInTheDocument();
    });
    await userEvent.click(screen.getByLabelText('链接'));

    expect(await screen.findByRole('button', { name: '移除链接' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /确\s*定/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /取\s*消/ })).not.toBeInTheDocument();
    const footer = document.querySelector('.antd-ui-tiptap-link-footer');
    expect(footer).toBeTruthy();
    expect(getComputedStyle(footer!).flexDirection).toBe('column');
    expect(getComputedStyle(footer!).gap).toBe('12px');
  });

  test('H5 允许项都在主栏时不展示更多', async () => {
    render(
      <Wrapper isMobile>
        <TiptapEditor
          toolbar={['bold', 'italic', 'bulletList', 'orderedList', 'link', 'image']}
          mobileToolbar={['bold', 'italic', 'bulletList', 'orderedList', 'link', 'image']}
        />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('加粗')).toBeInTheDocument();
    });
    expect(screen.getByLabelText('斜体')).toBeInTheDocument();
    expect(screen.getByLabelText('无序列表')).toBeInTheDocument();
    expect(screen.getByLabelText('有序列表')).toBeInTheDocument();
    expect(screen.getByLabelText('链接')).toBeInTheDocument();
    expect(screen.getByLabelText('插入图片')).toBeInTheDocument();
    expect(screen.queryByLabelText('更多')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('下划线')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('撤销')).not.toBeInTheDocument();
  });

  test('切换允许列表后工具栏跟随变化', async () => {
    const { rerender } = render(
      <Wrapper>
        <TiptapEditor toolbar={['bold', 'table']} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('插入表格')).toBeInTheDocument();
    });

    rerender(
      <Wrapper>
        <TiptapEditor toolbar={['bold']} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.queryByLabelText('插入表格')).not.toBeInTheDocument();
    });
    expect(screen.getByLabelText('加粗')).toBeEnabled();
  });

  test('挂载后可通过 ref 拿到 editor', async () => {
    const ref = createRef<TiptapEditorHandle>();
    render(
      <Wrapper>
        <TiptapEditor ref={ref} defaultValue="<p>句柄</p>" />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(ref.current?.editor).toBeTruthy();
    });
    expect(ref.current?.editor?.getText()).toContain('句柄');
  });

  test('受控值回到上次提交内容时仍会写回编辑器', async () => {
    const handle = createRef<TiptapEditorHandle>();
    const onChange = vi.fn();

    function Demo() {
      const [html, setHtml] = useState('<p>初始</p>');
      return (
        <>
          <TiptapEditor
            ref={handle}
            value={html}
            onChange={(next) => {
              onChange(next);
              setHtml(next);
            }}
          />
          <button type="button" onClick={() => setHtml('<p>外部</p>')}>
            外部写入
          </button>
          <button type="button" onClick={() => setHtml('<p>初始</p>')}>
            重置
          </button>
        </>
      );
    }

    const user = userEvent.setup();
    render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    await act(async () => {
      handle.current?.editor?.commands.insertContent('x');
    });
    await waitFor(() => {
      expect(onChange).toHaveBeenCalled();
    });
    await act(async () => {
      handle.current?.editor?.commands.undo();
    });
    await waitFor(() => {
      expect(screen.getByText('初始')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(onChange.mock.calls.at(-1)?.[0]).toContain('初始');
    });

    await user.click(screen.getByRole('button', { name: '外部写入' }));
    await waitFor(() => {
      expect(screen.getByText('外部')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: '重置' }));
    await waitFor(() => {
      expect(screen.getByText('初始')).toBeInTheDocument();
    });
  });

  test('父组件晚回写时撤销结果不能被旧值盖掉', async () => {
    const handle = createRef<TiptapEditorHandle>();
    const onChange = vi.fn();

    function Demo() {
      const [html, setHtml] = useState('<p>初始</p>');
      return (
        <TiptapEditor
          ref={handle}
          value={html}
          onChange={(next) => {
            onChange(next);
            window.setTimeout(() => setHtml(next), 50);
          }}
        />
      );
    }

    render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    await act(async () => {
      handle.current?.editor?.commands.insertContent('x');
    });
    await waitFor(() => {
      expect(onChange).toHaveBeenCalled();
    });
    await act(async () => {
      handle.current?.editor?.commands.undo();
    });
    await waitFor(() => {
      expect(handle.current?.editor?.getText()).toBe('初始');
    });

    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 80));
    });
    expect(handle.current?.editor?.getText()).toBe('初始');
  });

  test('更早的受控回写不能盖掉之后的撤销结果', async () => {
    const handle = createRef<TiptapEditorHandle>();
    const onChange = vi.fn();
    let changes = 0;
    const timers: number[] = [];

    function Demo() {
      const [html, setHtml] = useState('<p>初始</p>');
      return (
        <TiptapEditor
          ref={handle}
          value={html}
          onChange={(next) => {
            changes += 1;
            onChange(next);
            setHtml(next);
            if (changes === 1) {
              timers.push(window.setTimeout(() => setHtml(next), 300));
            }
          }}
        />
      );
    }

    render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );

    try {
      await waitFor(() => {
        expect(handle.current?.editor).toBeTruthy();
      });

      await act(async () => {
        handle.current?.editor?.commands.insertContent('x');
      });
      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });
      await act(async () => {
        handle.current?.editor?.commands.undo();
      });
      await waitFor(() => {
        expect(handle.current?.editor?.getText()).toBe('初始');
      });
      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange.mock.calls.at(-1)?.[0]).toContain('初始');
      });

      await act(async () => {
        await new Promise((resolve) => window.setTimeout(resolve, 360));
      });
      expect(handle.current?.editor?.getText()).toBe('初始');
    } finally {
      timers.forEach((timer) => window.clearTimeout(timer));
    }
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

  test('去掉脚本和事件属性', () => {
    const { container } = render(
      <Wrapper>
        <TiptapReview html='<p>安全</p><img src="x" onerror="alert(1)" /><script>alert(1)</script><a href="javascript:alert(1)">危险</a>' />
      </Wrapper>,
    );

    expect(screen.getByText('安全')).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('onerror')).toBeNull();
    expect(container.querySelector('a')?.getAttribute('href')).toBeNull();
  });
});

describe('i18n', () => {
  test('语言包键与母本一致', () => {
    const modules = import.meta.glob('../src/i18n/locales/*.ts', { eager: true });
    const expectedKeys = Object.keys(zh).sort();

    for (const [path, mod] of Object.entries(modules)) {
      const pack = (mod as { default: typeof zh }).default;
      expect(Object.keys(pack).sort(), path).toEqual(expectedKeys);
    }
  });
});
