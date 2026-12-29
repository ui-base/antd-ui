import { ConfigProvider as AntdUiConfigProvider } from '@antd-ui/config-provider';
import { App, ConfigProvider, Modal } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { loadNoticeTexts, resolveLocaleCode, resolveNoticeTexts } from '../src/locale';
import { zh } from '../src/i18n/locales/zh-cn';
import { resetPageLock } from '../src/page-lock';
import { useNotice } from '../src/index';

function createWrapper(locale = zhCN) {
  return function Wrapper(props: { children: ReactNode }) {
    return (
      <ConfigProvider locale={locale}>
        <AntdUiConfigProvider>
          <App>{props.children}</App>
        </AntdUiConfigProvider>
      </ConfigProvider>
    );
  };
}

/** 命令式调用会直接更新 antd 状态，需要放进 act。 */
function inAct<T>(call: () => T): T {
  let value!: T;
  act(() => {
    value = call();
  });
  return value;
}

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function buttonName(text: string) {
  return new RegExp(text.split('').join('\\s*'));
}

afterEach(() => {
  mockMatchMedia(false);
  act(() => {
    Modal.destroyAll();
  });
  document.getElementById('antd-ui-notice-mobile-toast')?.remove();
  resetPageLock();
});

describe('locale', () => {
  test('规范常见语言码', () => {
    expect(resolveLocaleCode('zh')).toBe('zh-CN');
    expect(resolveLocaleCode('zh-Hans')).toBe('zh-CN');
    expect(resolveLocaleCode('zh_TW')).toBe('zh-TW');
    expect(resolveLocaleCode('zh-HK')).toBe('zh-HK');
    expect(resolveLocaleCode('en-GB')).toBe('en-GB');
    expect(resolveLocaleCode('ja')).toBe('ja-JP');
    expect(resolveLocaleCode('pt')).toBe('pt-PT');
    expect(resolveLocaleCode('zh_cn')).toBe('zh-CN');
    expect(resolveLocaleCode('ZH_CN')).toBe('zh-CN');
    expect(resolveLocaleCode('by_BY')).toBe('be-BY');
    expect(resolveLocaleCode('tk_TK')).toBe('tk-TM');
    expect(resolveLocaleCode('sq')).toBe('sq-AL');
    expect(resolveLocaleCode('xx-YY', 'en-US')).toBe('en-US');
  });

  test('自定义文字覆盖内置 i18n', () => {
    expect(resolveNoticeTexts({ locale: 'zh-CN' })).toEqual({
      ok: '确定',
      cancel: '取消',
      iSee: '知道了',
    });
    expect(
      resolveNoticeTexts({
        locale: 'en-US',
        texts: { ok: '继续', iSee: '关闭' },
      }),
    ).toEqual({
      ok: '继续',
      cancel: 'Cancel',
      iSee: '关闭',
    });
  });

  test('en-GB 复用英文包，ja-JP 懒加载日文包', async () => {
    expect(resolveNoticeTexts({ locale: 'en-GB' })).toEqual({
      ok: 'OK',
      cancel: 'Cancel',
      iSee: 'Got it',
    });
    await expect(loadNoticeTexts({ locale: 'ja-JP' })).resolves.toEqual({
      ok: 'OK',
      cancel: 'キャンセル',
      iSee: '了解',
    });
    await expect(loadNoticeTexts({ locale: 'fr-CA' })).resolves.toEqual({
      ok: 'OK',
      cancel: 'Annuler',
      iSee: 'Compris',
    });
    await expect(loadNoticeTexts({ locale: 'sq_AL' })).resolves.toEqual({
      ok: 'OK',
      cancel: 'Anulo',
      iSee: 'E kuptova',
    });
  });

  test('语言包键与母本一致', async () => {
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

describe('useNotice', () => {
  test('返回命令式反馈方法', () => {
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });
    expect(typeof result.current.alert).toBe('function');
    expect(typeof result.current.confirm).toBe('function');
    expect(typeof result.current.toast).toBe('function');
    expect(typeof result.current.notification).toBe('function');
  });

  test('未包裹 antd App 时抛出错误', async () => {
    const { result } = renderHook(() => useNotice());
    await expect(result.current.alert('提示')).rejects.toThrow(
      'useNotice 必须在 antd 的 App 组件内使用',
    );
  });

  test('alert 使用内置中文按钮，并在确认后结束', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });
    const pending = inAct(() => result.current.alert('保存成功'));

    expect(await screen.findByText('保存成功')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '知道了' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '知道了' }));
    await pending;
  });

  test('alert 打开时锁住页面滚动，关闭后恢复', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });
    const pending = inAct(() => result.current.alert('锁住滚动'));

    expect(await screen.findByText('锁住滚动')).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');

    await user.click(screen.getByRole('button', { name: '知道了' }));
    await pending;
    await waitFor(() => {
      expect(document.documentElement.style.overflow).toBe('');
      expect(document.body.style.position).toBe('');
    });
  });

  test('移动端 confirm 打开时锁住页面滚动', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    const pending = inAct(() => result.current.confirm('还要继续吗？'));
    expect(await screen.findByText('还要继续吗？')).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');

    await user.click(screen.getByRole('button', { name: '取消' }));
    await expect(pending).resolves.toBe(false);
    await waitFor(() => {
      expect(document.documentElement.style.overflow).toBe('');
    });
  });

  test('跟随 antd 英文 locale', async () => {
    const { result } = renderHook(() => useNotice(), {
      wrapper: createWrapper(enUS),
    });
    void inAct(() => result.current.alert('Saved'));

    expect(await screen.findByRole('button', { name: 'Got it' })).toBeInTheDocument();
  });

  test('挂载后切换语言，alert 按钮跟随新语言', async () => {
    const user = userEvent.setup();

    function AlertButton() {
      const notice = useNotice();
      return (
        <button type="button" onClick={() => void notice.alert('切换后')}>
          alert
        </button>
      );
    }

    function Demo(props: { locale: typeof zhCN }) {
      return (
        <ConfigProvider locale={props.locale}>
          <AntdUiConfigProvider>
            <App>
              <AlertButton />
            </App>
          </AntdUiConfigProvider>
        </ConfigProvider>
      );
    }

    const { rerender } = render(<Demo locale={zhCN} />);
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(await screen.findByRole('button', { name: '知道了' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '知道了' }));

    rerender(<Demo locale={enUS} />);
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(await screen.findByRole('button', { name: 'Got it' })).toBeInTheDocument();
  });

  test('移动端挂载后切换语言，alert 与 confirm 按钮跟随新语言', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();

    function NoticeButtons() {
      const notice = useNotice();
      return (
        <>
          <button type="button" onClick={() => void notice.alert('切换后')}>
            alert
          </button>
          <button type="button" onClick={() => void notice.confirm('确认切换')}>
            confirm
          </button>
        </>
      );
    }

    function Demo(props: { locale: typeof zhCN }) {
      return (
        <ConfigProvider locale={props.locale}>
          <AntdUiConfigProvider isMobile>
            <App>
              <NoticeButtons />
            </App>
          </AntdUiConfigProvider>
        </ConfigProvider>
      );
    }

    const { rerender } = render(<Demo locale={zhCN} />);
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(await screen.findByRole('button', { name: '知道了' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '知道了' }));

    rerender(<Demo locale={enUS} />);
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(await screen.findByRole('button', { name: 'Got it' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Got it' }));

    await user.click(screen.getByRole('button', { name: 'confirm' }));
    expect(await screen.findByRole('button', { name: 'OK' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  test('移动端挂载后切换到日文，alert 按钮跟随新语言', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();

    function AlertButton() {
      const notice = useNotice();
      return (
        <button type="button" onClick={() => void notice.alert('切换后')}>
          alert
        </button>
      );
    }

    function Demo(props: { language: string }) {
      return (
        <ConfigProvider locale={zhCN}>
          <AntdUiConfigProvider isMobile language={props.language}>
            <App>
              <AlertButton />
            </App>
          </AntdUiConfigProvider>
        </ConfigProvider>
      );
    }

    const { rerender } = render(<Demo language="zh-CN" />);
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(await screen.findByRole('button', { name: '知道了' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '知道了' }));

    rerender(<Demo language="ja-JP" />);
    await loadNoticeTexts({ locale: 'ja-JP' });
    await user.click(screen.getByRole('button', { name: 'alert' }));
    expect(
      await screen.findByRole('button', { name: buttonName('了解') }),
    ).toBeInTheDocument();
  });

  test('自定义 locale 的语言包加载完成后刷新按钮文案', async () => {
    const { result } = renderHook(() => useNotice({ locale: 'ko-KR' }), {
      wrapper: createWrapper(),
    });
    const initial = result.current;
    await waitFor(() => {
      expect(result.current).not.toBe(initial);
    });
    void inAct(() => result.current.alert('저장됨'));

    expect(await screen.findByRole('button', { name: '확인' })).toBeInTheDocument();
  });

  test('日文 locale 会加载对应按钮文案', async () => {
    await loadNoticeTexts({ locale: 'ja-JP' });
    const { result } = renderHook(() => useNotice({ locale: 'ja-JP' }), {
      wrapper: createWrapper(),
    });
    void inAct(() => result.current.alert('保存しました'));

    expect(
      await screen.findByRole('button', { name: buttonName('了解') }),
    ).toBeInTheDocument();
  });

  test('单次调用可覆盖按钮文字', async () => {
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });
    void inAct(() => result.current.alert({ content: '自定义', okText: '关闭' }));

    expect(
      await screen.findByRole('button', { name: buttonName('关闭') }),
    ).toBeInTheDocument();
  });

  test('hook 级 texts 覆盖内置文案', async () => {
    const { result } = renderHook(() => useNotice({ texts: { iSee: '收下' } }), {
      wrapper: createWrapper(),
    });
    void inAct(() => result.current.alert('覆盖'));

    expect(
      await screen.findByRole('button', { name: buttonName('收下') }),
    ).toBeInTheDocument();
  });

  test('confirm 确认返回 true，取消返回 false', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    const confirmed = inAct(() => result.current.confirm('删除这条记录？'));
    expect(await screen.findByText('删除这条记录？')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: buttonName('确定') }));
    await expect(confirmed).resolves.toBe(true);

    const cancelled = inAct(() =>
      result.current.confirm({
        content: '还要继续吗？',
        cancelText: '再想想',
      }),
    );
    expect(await screen.findByText('还要继续吗？')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '再想想' }));
    await expect(cancelled).resolves.toBe(false);
  });

  test('PC confirm danger 时确认按钮为危险样式', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    const pending = inAct(() =>
      result.current.confirm({
        content: '确认删除？',
        okText: '删除',
        danger: true,
      }),
    );
    const okButton = await screen.findByRole('button', { name: buttonName('删除') });
    expect(okButton.className).toContain('ant-btn-dangerous');
    await user.click(okButton);
    await expect(pending).resolves.toBe(true);
  });

  test('移动端 confirm danger 时确认文字为错误色', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    const pending = inAct(() =>
      result.current.confirm({
        content: '确认删除？',
        okText: '删除',
        danger: true,
      }),
    );
    const okButton = await screen.findByRole('button', { name: '删除' });
    expect(okButton.className).toContain('antd-ui-notice-action-error');
    await user.click(okButton);
    await expect(pending).resolves.toBe(true);
  });

  test('toast 与 notification 可展示内容', async () => {
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    inAct(() => result.current.toast('已复制'));
    expect(await screen.findByText('已复制')).toBeInTheDocument();

    inAct(() =>
      result.current.notification({ title: '新消息', content: '你有一条通知' }),
    );
    expect(await screen.findByText('新消息')).toBeInTheDocument();
    expect(screen.getByText('你有一条通知')).toBeInTheDocument();
  });

  test('PC toast duration 按毫秒关闭', async () => {
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    inAct(() => result.current.toast({ content: '短提示', duration: 400 }));
    expect(await screen.findByText('短提示')).toBeInTheDocument();
    await waitFor(
      () => {
        const notice = document.querySelector('.ant-message-notice');
        expect(
          notice == null || notice.className.includes('ant-message-fade-leave'),
        ).toBe(true);
      },
      { timeout: 1200 },
    );
  });

  test('H5 toast duration 按毫秒关闭', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    inAct(() => result.current.toast({ content: '手机短提示', duration: 400 }));
    expect(await screen.findByText('手机短提示')).toBeInTheDocument();
    await waitFor(
      () => {
        expect(
          document
            .getElementById('antd-ui-notice-mobile-toast')
            ?.classList.contains('antd-ui-notice-toast-visible'),
        ).toBe(false);
      },
      { timeout: 1200 },
    );
  });

  test('移动端 alert 使用自定义底部按钮', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotice({ locale: 'zh-CN' }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    const pending = inAct(() =>
      result.current.alert({ title: '提示', content: '移动端内容' }),
    );
    expect(await screen.findByText('移动端内容')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '知道了' }));
    await pending;
  });

  test('移动端 notification 使用顶部铺满容器', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    inAct(() =>
      result.current.notification({ title: '新消息', content: '你有一条通知' }),
    );
    expect(await screen.findByText('新消息')).toBeInTheDocument();
    expect(document.querySelector('.antd-ui-notice-mobile')).toBeTruthy();
    expect(document.querySelector('.ant-notification-top')).toBeTruthy();
  });

  test('移动端 toast 渲染居中轻提示', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    inAct(() => result.current.toast({ content: '手机提示', type: 'success' }));
    expect(await screen.findByText('手机提示')).toBeInTheDocument();
    expect(document.getElementById('antd-ui-notice-mobile-toast')).toBeTruthy();
  });

  test('移动端对话框写入 antd token 变量，并允许 className 覆盖', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(
      () =>
        useNotice({ className: 'custom-notice', classNames: { okButton: 'custom-ok' } }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    void inAct(() => result.current.alert({ title: '提示', content: '可覆盖样式' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.className).toContain('custom-notice');
    expect(dialog.style.getPropertyValue('--antd-ui-notice-color-info')).toBeTruthy();
    expect(document.querySelector('.custom-ok')).toBeTruthy();
  });

  test('移动端可用 styles.root 覆盖对话框宽度', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    void inAct(() =>
      result.current.alert({
        title: '提示',
        content: '自定义宽度',
        styles: { root: { width: 280 } },
      }),
    );
    const dialog = await screen.findByRole('dialog');
    const modal = dialog.classList.contains('ant-modal')
      ? dialog
      : dialog.querySelector('.ant-modal');
    expect(modal).toBeTruthy();
    expect((modal as HTMLElement).style.width).toBe('280px');
  });

  test('PC 端 okButton / body 语义节点可覆盖', async () => {
    const { result } = renderHook(
      () =>
        useNotice({
          classNames: { okButton: 'pc-ok', body: 'pc-body' },
        }),
      { wrapper: createWrapper() },
    );

    void inAct(() => result.current.confirm('确认样式'));
    expect(await screen.findByText('确认样式')).toBeInTheDocument();
    expect(document.querySelector('.pc-ok')).toBeTruthy();
    expect(document.querySelector('.pc-body')).toBeTruthy();
  });

  test('单次调用可覆盖 toast 样式', async () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useNotice(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    inAct(() =>
      result.current.toast({
        content: '自定义 toast',
        className: 'custom-toast',
        styles: { toast: { letterSpacing: '1px' } },
      }),
    );
    expect(await screen.findByText('自定义 toast')).toBeInTheDocument();
    const toast = document.getElementById('antd-ui-notice-mobile-toast');
    expect(toast?.className).toContain('custom-toast');
    expect(toast?.style.letterSpacing).toBe('1px');
    expect(toast?.style.getPropertyValue('--antd-ui-notice-toast-bg')).toBeTruthy();
  });

  test('修改 antd token 后反馈样式跟随变化', async () => {
    mockMatchMedia(true);
    const wrapper = (props: { children: ReactNode }) => (
      <ConfigProvider locale={zhCN} theme={{ token: { colorInfo: '#123456' } }}>
        <AntdUiConfigProvider>
          <App>{props.children}</App>
        </AntdUiConfigProvider>
      </ConfigProvider>
    );
    const { result } = renderHook(() => useNotice(), { wrapper });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    void inAct(() => result.current.alert('token'));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.style.getPropertyValue('--antd-ui-notice-color-info')).toBe('#123456');
  });

  test('ConfigProvider 可局部覆盖 notice 样式', async () => {
    mockMatchMedia(true);
    const wrapper = (props: { children: ReactNode }) => (
      <ConfigProvider locale={zhCN}>
        <AntdUiConfigProvider components={{ notice: { className: 'provider-notice' } }}>
          <App>{props.children}</App>
        </AntdUiConfigProvider>
      </ConfigProvider>
    );
    const { result } = renderHook(() => useNotice(), { wrapper });

    await waitFor(() => {
      expect(result.current.isMobile).toBe(true);
    });

    void inAct(() => result.current.alert('局部配置'));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.className).toContain('provider-notice');
  });
});

describe('render smoke', () => {
  test('可在页面中调用 toast', async () => {
    function Demo() {
      const notice = useNotice();
      return (
        <button type="button" onClick={() => notice.toast('ok')}>
          toast
        </button>
      );
    }

    const user = userEvent.setup();
    render(
      <ConfigProvider locale={zhCN}>
        <AntdUiConfigProvider>
          <App>
            <Demo />
          </App>
        </AntdUiConfigProvider>
      </ConfigProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'toast' }));
    expect(await screen.findByText('ok')).toBeInTheDocument();
  });
});
