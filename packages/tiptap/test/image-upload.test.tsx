import { ConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { TiptapEditor } from '../src/index';
import type { TiptapEditorHandle } from '../src/types';

function Wrapper(props: { children: ReactNode }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider isMobile={false}>
        <App>
          <Form>
            <Form.Item>{props.children}</Form.Item>
          </Form>
        </App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

function pngResponse() {
  return new Response(new Blob(['png'], { type: 'image/png' }), {
    status: 200,
    headers: { 'Content-Type': 'image/png' },
  });
}

async function insertImageByUrl(url: string) {
  const user = userEvent.setup();
  await user.click(await screen.findByLabelText('插入图片'));
  await user.click(await screen.findByText('图片链接'));
  const input = await screen.findByPlaceholderText('https://example.com/image.png');
  await user.clear(input);
  await user.type(input, url);
  const dialog = await screen.findByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: /^插\s*入$/ }));
}

function pasteHtml(html: string) {
  const editor = document.querySelector('.tiptap');
  expect(editor).toBeTruthy();
  const clipboardData = {
    files: [] as File[],
    items: [] as DataTransferItem[],
    getData: (type: string) => (type === 'text/html' ? html : ''),
  };
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: clipboardData });
  editor!.dispatchEvent(event);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('链接图片转存', () => {
  test('插入图片链接时，未传回调则浏览器抓取后再上传', async () => {
    const fetchMock = vi.fn(async () => pngResponse());
    vi.stubGlobal('fetch', fetchMock);
    const uploadImage = vi.fn(async () => 'https://cdn.example.com/saved.png');
    const handle = createRef<TiptapEditorHandle>();

    render(
      <Wrapper>
        <TiptapEditor ref={handle} uploadImage={uploadImage} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    await insertImageByUrl('https://img.example.com/photo.png');

    await waitFor(() => {
      expect(uploadImage).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).toHaveBeenCalledWith('https://img.example.com/photo.png');
    expect(uploadImage.mock.calls.at(0)?.at(0)).toBeInstanceOf(File);
    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain(
        'https://cdn.example.com/saved.png',
      );
    });
  });

  test('插入图片链接时，传入回调则交给调用方转存', async () => {
    const fetchMock = vi.fn(async () => pngResponse());
    vi.stubGlobal('fetch', fetchMock);
    const uploadImage = vi.fn(async () => 'https://cdn.example.com/local.png');
    const uploadImageFromUrl = vi.fn(async (url: string) => {
      expect(url).toBe('https://img.example.com/photo.png');
      return 'https://cdn.example.com/from-server.png';
    });
    const handle = createRef<TiptapEditorHandle>();

    render(
      <Wrapper>
        <TiptapEditor
          ref={handle}
          uploadImage={uploadImage}
          uploadImageFromUrl={uploadImageFromUrl}
        />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    await insertImageByUrl('https://img.example.com/photo.png');

    await waitFor(() => {
      expect(uploadImageFromUrl).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(uploadImage).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain(
        'https://cdn.example.com/from-server.png',
      );
    });
  });

  test('粘贴含 img 的内容时，未传回调则浏览器抓取后再上传', async () => {
    const fetchMock = vi.fn(async () => pngResponse());
    vi.stubGlobal('fetch', fetchMock);
    const uploadImage = vi.fn(async () => 'https://cdn.example.com/pasted.png');
    const handle = createRef<TiptapEditorHandle>();

    render(
      <Wrapper>
        <TiptapEditor ref={handle} uploadImage={uploadImage} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    pasteHtml('<p>说明</p><img src="https://img.example.com/paste.png" />');

    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain('paste.png');
    });
    await waitFor(() => {
      expect(uploadImage).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).toHaveBeenCalledWith('https://img.example.com/paste.png');
    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain(
        'https://cdn.example.com/pasted.png',
      );
    });
  });

  test('粘贴含 img 的内容时，传入回调则交给调用方转存', async () => {
    const fetchMock = vi.fn(async () => pngResponse());
    vi.stubGlobal('fetch', fetchMock);
    const uploadImage = vi.fn(async () => 'https://cdn.example.com/local.png');
    const uploadImageFromUrl = vi.fn(
      async () => 'https://cdn.example.com/paste-server.png',
    );
    const handle = createRef<TiptapEditorHandle>();

    render(
      <Wrapper>
        <TiptapEditor
          ref={handle}
          uploadImage={uploadImage}
          uploadImageFromUrl={uploadImageFromUrl}
        />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    pasteHtml('<p>说明</p><img src="https://img.example.com/paste.png" />');

    await waitFor(() => {
      expect(uploadImageFromUrl).toHaveBeenCalledWith(
        'https://img.example.com/paste.png',
      );
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(uploadImage).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain(
        'https://cdn.example.com/paste-server.png',
      );
    });
  });

  test('浏览器抓取失败时保留原链接', async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    vi.stubGlobal('fetch', fetchMock);
    const uploadImage = vi.fn(async () => 'https://cdn.example.com/saved.png');
    const handle = createRef<TiptapEditorHandle>();

    render(
      <Wrapper>
        <TiptapEditor ref={handle} uploadImage={uploadImage} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(handle.current?.editor).toBeTruthy();
    });

    await insertImageByUrl('https://img.example.com/photo.png');

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });
    expect(uploadImage).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(handle.current?.editor?.getHTML()).toContain(
        'https://img.example.com/photo.png',
      );
    });
  });
});
