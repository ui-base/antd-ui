import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useRef, useState } from 'react';
import type { FormInstance } from 'antd';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { zh } from '../src/i18n/locales/zh-cn';
import {
  useVerificationCode,
  VerificationCodeButton,
  VerificationCodeInput,
} from '../src/index';
import type { VerificationCodeActions } from '../src/index';

function Wrapper(props: { children: ReactNode; language?: string }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider language={props.language ?? 'zh-CN'} isMobile={false}>
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

afterEach(() => {
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('VerificationCodeInput', () => {
  test('只保留数字并在输满时触发', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <Wrapper>
        <VerificationCodeInput
          length={6}
          onSend={vi.fn()}
          onChange={onChange}
          onComplete={onComplete}
        />
      </Wrapper>,
    );
    const input = screen.getByRole('textbox');
    await user.type(input, 'ab１２３');
    expect(input).toHaveValue('123');
    await user.paste('45 6789');
    expect(input).toHaveValue('123456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
  });

  test('字母验证码保留大小写', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <VerificationCodeInput charset="alphanumeric" length={4} onSend={vi.fn()} />
      </Wrapper>,
    );
    await user.type(screen.getByRole('textbox'), 'a-B1!');
    expect(screen.getByRole('textbox')).toHaveValue('aB1');
  });

  test('发送成功后倒计时，失败后可以重试', async () => {
    const user = userEvent.setup();
    const onSend = vi
      .fn()
      .mockRejectedValueOnce(new Error('网络错误'))
      .mockResolvedValue(2);
    const onError = vi.fn();
    render(
      <Wrapper>
        <VerificationCodeInput onSend={onSend} onError={onError} />
      </Wrapper>,
    );
    const button = screen.getByRole('button', { name: /获取验证码/ });
    await user.click(button);
    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: /获取验证码/ })).toBeEnabled();

    await user.click(button);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /2 秒后重新获取/ })).toBeDisabled(),
    );
    expect(onSend).toHaveBeenCalledTimes(2);
  });

  test('发送前检查失败时不发送', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <Wrapper>
        <VerificationCodeInput beforeSend={() => false} onSend={onSend} />
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /获取验证码/ }));
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /获取验证码/ })).toBeEnabled();
  });

  test('倒计时按截止时间计算，结束后可以重新获取', async () => {
    vi.useFakeTimers();
    const onCountdownEnd = vi.fn();
    render(
      <Wrapper>
        <VerificationCodeInput onSend={async () => 3} onCountdownEnd={onCountdownEnd} />
      </Wrapper>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /获取验证码/ }));
    });
    expect(screen.getByRole('button', { name: /3 秒后重新获取/ })).toBeDisabled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100);
    });
    expect(screen.getByRole('button', { name: /重新获取/ })).toBeEnabled();
    expect(onCountdownEnd).toHaveBeenCalledTimes(1);
  });

  test('刷新和重新挂载后继续倒计时', async () => {
    vi.useFakeTimers();
    const view = render(
      <Wrapper>
        <VerificationCodeInput persistKey="login" onSend={async () => 60} />
      </Wrapper>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /获取验证码/ }));
    });
    expect(screen.getByRole('button', { name: /60 秒后重新获取/ })).toBeInTheDocument();
    view.unmount();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    render(
      <Wrapper>
        <VerificationCodeInput persistKey="login" onSend={vi.fn()} />
      </Wrapper>,
    );
    expect(screen.getByRole('button', { name: /40 秒后重新获取/ })).toBeDisabled();
  });

  test('相同 key 的实例共享倒计时', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <VerificationCodeInput persistKey="shared" onSend={async () => 10} />
        <VerificationCodeButton persistKey="shared" onSend={vi.fn()} />
      </Wrapper>,
    );
    await user.click(screen.getAllByRole('button', { name: /获取验证码/ })[0]!);
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: /10 秒后重新获取/ })).toHaveLength(2),
    );
  });

  test('自动发送只触发一次', async () => {
    const onSend = vi.fn().mockResolvedValue(5);
    const { rerender } = render(
      <Wrapper>
        <VerificationCodeInput autoSend onSend={onSend} />
      </Wrapper>,
    );
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
    rerender(
      <Wrapper>
        <VerificationCodeInput autoSend onSend={onSend} />
      </Wrapper>,
    );
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  test('可通过句柄重置', async () => {
    const user = userEvent.setup();
    function Demo() {
      const actionRef = useRef<VerificationCodeActions>(null);
      return (
        <>
          <VerificationCodeInput actionRef={actionRef} onSend={async () => 30} />
          <Button onClick={() => actionRef.current?.reset()}>重置</Button>
        </>
      );
    }
    render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /获取验证码/ }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /30 秒后重新获取/ })).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: /重\s*置/ }));
    expect(screen.getByRole('button', { name: /获取验证码/ })).toBeEnabled();
  });

  test('可直接放进表单', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <Form.Item name="code" label="验证码" rules={[{ required: true }]}>
            <VerificationCodeInput length={4} onSend={async () => 60} />
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    expect(await screen.findByText('请输入验证码')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox'), '2468');
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ code: '2468' }));
  });

  test('默认带发送图标，可隐藏', () => {
    const { container, rerender } = render(
      <Wrapper>
        <VerificationCodeButton onSend={vi.fn()} />
      </Wrapper>,
    );
    expect(container.querySelector('.anticon-send')).toBeInTheDocument();
    rerender(
      <Wrapper>
        <VerificationCodeButton onSend={vi.fn()} buttonProps={{ icon: null }} />
      </Wrapper>,
    );
    expect(container.querySelector('.anticon-send')).not.toBeInTheDocument();
  });

  test.each(['自身', '表单'])('%s禁用时不发送，解除后自动发送', async (source) => {
    const onSend = vi.fn().mockResolvedValue(5);
    const actionRef = createRef<VerificationCodeActions>();
    const view = (disabled: boolean) => (
      <Wrapper>
        <Form disabled={source === '表单' && disabled}>
          <VerificationCodeInput
            autoSend
            actionRef={actionRef}
            disabled={source === '自身' ? disabled : undefined}
            onSend={onSend}
          />
        </Form>
      </Wrapper>
    );
    const { rerender } = render(view(true));
    expect(await actionRef.current!.send()).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
    rerender(view(false));
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
  });

  test('按钮应用语义化样式', () => {
    render(
      <Wrapper>
        <VerificationCodeInput
          onSend={vi.fn()}
          buttonProps={{ className: 'from-props', style: { opacity: 0.5 } }}
          classNames={{ button: 'custom-button' }}
          styles={{ button: { color: 'rgb(255, 0, 0)' } }}
        />
      </Wrapper>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('from-props', 'custom-button');
    expect(button.style.color).toBe('rgb(255, 0, 0)');
    expect(button.style.opacity).toBe('0.5');
  });

  test.each(['compact', 'separate', 'inline'] as const)(
    '%s 布局空间不足时倒计时只显示秒数',
    async (layout) => {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
        this: HTMLElement,
      ) {
        return this.tagName === 'INPUT' ? 40 : 200;
      });
      render(
        <Wrapper>
          <VerificationCodeInput autoSend layout={layout} onSend={() => 60} />
        </Wrapper>,
      );
      const button = await screen.findByRole('button', { name: '60 秒后重新获取' });
      expect(button).toHaveTextContent(/^60秒$/);
    },
  );

  test.each(['compact', 'separate', 'inline'] as const)(
    '%s 布局发送成功后聚焦输入框',
    async (layout) => {
      const user = userEvent.setup();
      render(
        <Wrapper>
          <VerificationCodeInput layout={layout} onSend={() => 30} />
        </Wrapper>,
      );
      await user.click(screen.getByRole('button', { name: /获取验证码/ }));
      await waitFor(() => expect(screen.getByRole('textbox')).toHaveFocus());
    },
  );

  test.each(['compact', 'inline', 'otp'] as const)(
    '%s 布局发送完成前不聚焦输入框',
    async (layout) => {
      const user = userEvent.setup();
      let finish!: (seconds: number) => void;
      render(
        <Wrapper>
          <VerificationCodeInput
            layout={layout}
            onSend={() => new Promise((resolve) => (finish = resolve))}
          />
        </Wrapper>,
      );
      const input = screen.getByRole('textbox');
      await user.click(screen.getByRole('button', { name: /获取验证码/ }));
      expect(input).not.toHaveFocus();
      expect(document.querySelector('input[aria-hidden="true"]')).toBeNull();
      finish(30);
      await waitFor(() => expect(input).toHaveFocus());
    },
  );

  test.each(['compact', 'inline', 'otp'] as const)(
    '触屏 %s 布局发送完成前不聚焦输入框，成功后再聚焦',
    async (layout) => {
      const original = window.matchMedia;
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: (query: string) => ({
          matches: query.includes('pointer: coarse') || query.includes('hover: none'),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }),
      });
      try {
        const user = userEvent.setup();
        let finish!: (seconds: number) => void;
        render(
          <Wrapper>
            <VerificationCodeInput
              layout={layout}
              onSend={() => new Promise((resolve) => (finish = resolve))}
            />
          </Wrapper>,
        );
        const input = screen.getByRole('textbox');
        await user.click(screen.getByRole('button', { name: /获取验证码/ }));
        const dummy = document.querySelector('input[aria-hidden="true"]');
        expect(input).not.toHaveFocus();
        expect(dummy).toHaveAttribute('inputmode', 'none');
        expect(dummy).toHaveFocus();
        finish(30);
        await waitFor(() => expect(input).toHaveFocus());
        await waitFor(() =>
          expect(document.querySelector('input[aria-hidden="true"]')).toBeNull(),
        );
      } finally {
        Object.defineProperty(window, 'matchMedia', {
          writable: true,
          configurable: true,
          value: original,
        });
        document
          .querySelectorAll('input[aria-hidden="true"]')
          .forEach((node) => node.remove());
      }
    },
  );

  test('跟随当前语言', () => {
    render(
      <Wrapper language="en-US">
        <VerificationCodeInput onSend={vi.fn()} />
      </Wrapper>,
    );
    expect(screen.getByRole('button', { name: 'Send code' })).toBeInTheDocument();
  });
});

describe('useVerificationCode', () => {
  test('手动发送后不再自动发送，换 key 后重新自动发送', async () => {
    const onSend = vi.fn().mockResolvedValue(0);
    const { result, rerender } = renderHook(
      (props: { autoSend: boolean; persistKey: string }) =>
        useVerificationCode({ ...props, onSend }),
      { initialProps: { autoSend: false, persistKey: 'a' } },
    );
    await act(() => result.current.send());
    rerender({ autoSend: true, persistKey: 'a' });
    expect(onSend).toHaveBeenCalledTimes(1);
    rerender({ autoSend: true, persistKey: 'b' });
    await waitFor(() => expect(result.current.sent).toBe(true));
    expect(onSend).toHaveBeenCalledTimes(2);
    rerender({ autoSend: true, persistKey: 'a' });
    expect(onSend).toHaveBeenCalledTimes(2);
  });

  test('发送途中换 key 不会锁住新的 key', async () => {
    let finish!: (seconds: number) => void;
    const onSend = vi
      .fn()
      .mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)))
      .mockResolvedValue(20);
    const onSent = vi.fn();
    const { result, rerender } = renderHook(
      (persistKey: string) => useVerificationCode({ persistKey, onSend, onSent }),
      { initialProps: 'a' },
    );
    let first!: Promise<boolean>;
    act(() => {
      first = result.current.send();
    });
    expect(result.current.sending).toBe(true);
    rerender('b');
    expect(result.current.sending).toBe(false);
    expect(result.current.canSend).toBe(true);
    rerender('a');
    expect(result.current.sending).toBe(true);
    rerender('b');
    await act(async () => {
      finish(30);
      expect(await first).toBe(false);
    });
    expect(onSent).not.toHaveBeenCalled();
    expect(result.current.remaining).toBe(0);
    await act(() => result.current.send());
    expect(result.current.remaining).toBe(20);
    rerender('a');
    expect(result.current.remaining).toBe(30);
  });

  test('返回数字时使用该秒数，返回 false 时不倒计时', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [mode, setMode] = useState<'ok' | 'cancel'>('ok');
      const state = useVerificationCode({
        onSend: async () => (mode === 'cancel' ? false : 7),
      });
      return (
        <>
          <span>{state.remaining}</span>
          <Button onClick={() => void state.send()}>发送</Button>
          <Button onClick={() => setMode('cancel')}>改为取消</Button>
        </>
      );
    }
    render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /发\s*送/ }));
    await waitFor(() => expect(screen.getByText('7')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: '改为取消' }));
  });
});

describe('otp 布局', () => {
  const cells = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('.antd-ui-verification-code-cell')).map(
      (cell) => cell.textContent,
    );

  test('默认 6 格，逐位输入并在输满时触发', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    const { container } = render(
      <Wrapper>
        <VerificationCodeInput
          layout="otp"
          onSend={vi.fn()}
          onChange={onChange}
          onComplete={onComplete}
        />
      </Wrapper>,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
    await user.type(input, '1a2');
    expect(onChange).toHaveBeenLastCalledWith('12');
    expect(cells(container)).toEqual(['1', '2', '', '', '', '']);
    expect(container.querySelectorAll('.antd-ui-verification-code-cell')[2]).toHaveClass(
      'antd-ui-verification-code-cell-active',
    );
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('1');
    await user.paste('987 654');
    expect(input).toHaveValue('987654');
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('987654');
  });

  test('全选后可以一次清空，聚焦时的自动全选不保留', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <VerificationCodeInput layout="otp" defaultValue="1234" onSend={vi.fn()} />
      </Wrapper>,
    );
    const input = screen.getByRole<HTMLInputElement>('textbox');
    act(() => input.focus());
    input.setSelectionRange(0, 4);
    fireEvent.select(input);
    expect(input.selectionStart).toBe(4);

    fireEvent.keyDown(input, { key: 'a', ctrlKey: true });
    input.setSelectionRange(0, 4);
    fireEvent.select(input);
    expect(input.selectionStart).toBe(0);
    expect(
      container.querySelectorAll('.antd-ui-verification-code-cell-selected'),
    ).toHaveLength(4);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('');
  });

  test('发送成功后聚焦', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <VerificationCodeInput layout="otp" length={4} onSend={() => 30} />
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /获取验证码/ }));
    await waitFor(() => expect(screen.getByRole('textbox')).toHaveFocus());
  });

  test('跟随表单的校验状态和全局禁用', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const { rerender } = render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <Form.Item name="code" label="验证码" rules={[{ required: true, len: 4 }]}>
            <VerificationCodeInput layout="otp" length={4} onSend={vi.fn()} />
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );
    const input = screen.getByLabelText('验证码');
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    await user.type(input, '2468');
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ code: '2468' }));

    rerender(
      <Wrapper>
        <AntdConfigProvider componentDisabled>
          <VerificationCodeInput layout="otp" onSend={vi.fn()} />
        </AntdConfigProvider>
      </Wrapper>,
    );
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  test('在表单中支持回填、重置、聚焦和失焦校验', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    let form!: FormInstance;
    function Demo() {
      [form] = Form.useForm();
      return (
        <Form form={form} onFinish={onFinish} validateTrigger="onBlur">
          <Form.Item name="code" label="验证码" rules={[{ len: 4, message: '位数不足' }]}>
            <VerificationCodeInput layout="otp" length={4} onSend={() => 30} />
          </Form.Item>
        </Form>
      );
    }
    const { container } = render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );
    const input = screen.getByLabelText('验证码');
    const border = () =>
      (
        container.querySelector('.antd-ui-verification-code-cells') as HTMLElement
      ).style.getPropertyValue('--antd-ui-verification-code-cell-border');
    const normal = border();

    await user.click(screen.getByRole('button', { name: /获取验证码/ }));
    await waitFor(() => expect(input).toHaveFocus());
    expect(onFinish).not.toHaveBeenCalled();

    await user.type(input, '12');
    expect(form.getFieldValue('code')).toBe('12');
    await user.tab();
    expect(await screen.findByText('位数不足')).toBeInTheDocument();
    expect(border()).not.toBe(normal);

    act(() => form.resetFields());
    await waitFor(() => expect(cells(container).join('')).toBe(''));
    expect(screen.getByLabelText('验证码')).toHaveValue('');
    expect(border()).toBe(normal);

    act(() => form.setFieldValue('code', '5678'));
    expect(cells(container).join('')).toBe('5678');
    act(() => form.setFieldValue('code', undefined));
    expect(cells(container).join('')).toBe('');

    act(() => form.focusField('code'));
    expect(screen.getByLabelText('验证码')).toHaveFocus();
  });

  test('跟随表单的禁用、尺寸和警告状态', () => {
    const read = (name: string) =>
      (
        document.querySelector('.antd-ui-verification-code-cells') as HTMLElement
      ).style.getPropertyValue(`--antd-ui-verification-code-${name}`);
    const view = (warning: boolean) => (
      <Wrapper>
        <Form disabled={!warning} size="large">
          <Form.Item name="code" validateStatus={warning ? 'warning' : undefined}>
            <VerificationCodeInput layout="otp" onSend={vi.fn()} />
          </Form.Item>
        </Form>
      </Wrapper>
    );
    const { rerender } = render(view(false));
    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByRole('button')).toBeDisabled();
    expect(read('cell-size')).toBe('40px');
    const normal = read('cell-border');
    rerender(view(true));
    expect(screen.getByRole('textbox')).toBeEnabled();
    expect(read('cell-border')).not.toBe(normal);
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
