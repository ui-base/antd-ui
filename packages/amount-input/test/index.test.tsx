import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button, ConfigProvider as AntdConfigProvider, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { formatDisplayAmount } from '../src/format';
import { AmountInput } from '../src/index';
import { measureClampHintLeft } from '../src/measure';

function Wrapper(props: { children: ReactNode; isMobile?: boolean; language?: string }) {
  return (
    <AntdConfigProvider locale={zhCN}>
      <ConfigProvider
        isMobile={props.isMobile ?? false}
        language={props.language ?? 'zh-CN'}
      >
        <App>{props.children}</App>
      </ConfigProvider>
    </AntdConfigProvider>
  );
}

describe('AmountInput', () => {
  test('按分单位显示主单位金额', () => {
    render(
      <Wrapper>
        <AmountInput value={1234} currency="USD" />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('12.34');
  });

  test('按汇率显示并回传记账金额', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput value={1000} rate={7.2} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('72.00');

    await user.click(input);
    await user.clear(input);
    await user.type(input, '36');
    expect(onChange).toHaveBeenLastCalledWith(500);
  });

  test('编辑中保留草稿，避免换算回写', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput value={10} rate={3} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('0.30');

    await user.click(input);
    await user.clear(input);
    await user.type(input, '0.10');
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('spinbutton')).toHaveValue('0.10');
  });

  test('输入 0.01 时保留小数，即使换算后的记账金额为 0', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function Demo() {
      const [value, setValue] = useState<number | null>(1000);
      return (
        <AmountInput
          value={value}
          currency="CNY"
          rate={7.2}
          min={100}
          grouped
          onChange={(next) => {
            setValue(next);
            onChange(next);
          }}
        />
      );
    }

    const { container } = render(
      <Wrapper>
        <Demo />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '0');
    expect(input).toHaveValue('0');
    await user.type(input, '.');
    expect(input).toHaveValue('0.');
    await user.type(input, '0');
    expect(input).toHaveValue('0.0');
    await user.type(input, '1');

    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole('spinbutton')).toHaveValue('0.01');
    expect(container.querySelector('.antd-ui-amount-input-clamp-hint')).toHaveTextContent(
      '7.20',
    );

    await user.tab();
    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('7.20');
    });
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  test('输入无法转为 Number 时拒绝，失焦后回填真值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1234} currency="USD" onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '12.30');
    expect(input).toHaveValue('12.30');
    expect(onChange).toHaveBeenLastCalledWith(1230);

    await user.type(input, '.');
    expect(input).toHaveValue('12.30');
    await user.type(input, 'a');
    expect(input).toHaveValue('12.30');

    await user.tab();
    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('12.30');
    });
    expect(onChange).toHaveBeenLastCalledWith(1230);
  });

  test('默认可输入科学计数，失焦后回填真值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={100} scale={1} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '1e');
    expect(input).toHaveValue('1e');
    await user.type(input, '2');
    expect(input).toHaveValue('1e2');
    expect(onChange).toHaveBeenLastCalledWith(100);

    await user.tab();
    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('100.00');
    });
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  test('关闭 allowExponent 后拒绝输入 e', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AmountInput defaultValue={1234} currency="USD" allowExponent={false} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '12.30');
    await user.type(input, 'e');
    expect(input).toHaveValue('12.30');
  });

  test('失焦时夹到上下限', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1500} min={1000} max={2000} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '30');
    expect(input.closest('.ant-input-number')).toHaveClass(
      'ant-input-number-status-error',
    );
    await user.tab();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('20.00');
    });
    expect(onChange).toHaveBeenLastCalledWith(2000);
  });

  test('低于下限时在数字右侧显示失焦后的灰色金额', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <AmountInput defaultValue={1500} min={1000} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '3');

    const hint = container.querySelector('.antd-ui-amount-input-clamp-hint');
    expect(hint).toHaveTextContent('10.00');

    await user.tab();
    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('10.00');
    });
    expect(container.querySelector('.antd-ui-amount-input-clamp-hint')).toBeNull();
  });

  test('关闭 showClampHint 后不显示灰色夹紧金额', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wrapper>
        <AmountInput defaultValue={1500} min={1000} showClampHint={false} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '3');

    expect(container.querySelector('.antd-ui-amount-input-clamp-hint')).toBeNull();
  });

  test('允许清空，便于表单必填校验', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1234} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    await user.tab();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('');
    });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  test('非编辑状态可显示千分位', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <AmountInput defaultValue={123456} grouped />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('1,234.56');

    await user.click(input);
    expect(input).toHaveValue('1234.56');

    await user.tab();
    await waitFor(() => {
      expect(screen.getByRole('spinbutton')).toHaveValue('1,234.56');
    });
  });

  test('日元按 0 位小数展示', () => {
    render(
      <Wrapper>
        <AmountInput value={1500} scale={1} currency="JPY" />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('1500');
  });

  test.each([
    [undefined, '15.00'],
    ['USD', '15.00'],
    ['JPY', '15'],
    ['KWD', '15.000'],
  ])('currency 为 %s 时 scale 固定默认为 100', (currency, text) => {
    render(
      <Wrapper>
        <AmountInput value={1500} currency={currency} />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue(text);
  });

  test('日元未传 scale 时仍按 100 回传', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1500} currency="JPY" onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('15');
    await user.clear(input);
    await user.type(input, '800');
    expect(onChange).toHaveBeenLastCalledWith(80000);
  });

  test('传了 rate 时 scale 仍默认为 100', () => {
    render(
      <Wrapper>
        <AmountInput value={1000} currency="JPY" rate={157} />
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('1570');
  });

  test.each(['de-DE', 'vi-VN'])('%s 下用逗号输入小数', async (language) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper language={language}>
        <AmountInput defaultValue={1234} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('12,34');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '0,01');
    expect(input).toHaveValue('0,01');
    expect(onChange).toHaveBeenLastCalledWith(1);

    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('0,01');
    });
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  test.each(['de-DE', 'vi-VN'])('%s 下聚焦千分位后失焦不改金额', async (language) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper language={language}>
        <AmountInput defaultValue={1234567} grouped onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue('12.345,67');
    await user.click(input);
    expect(input).toHaveValue('12345,67');
    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('12.345,67');
    });
    expect(onChange).not.toHaveBeenCalled();

    await user.click(input);
    await user.keyboard('{Backspace}8');
    expect(input).toHaveValue('12345,68');
    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('12.345,68');
    });
    expect(onChange).toHaveBeenLastCalledWith(1234568);
  });

  test('de-DE 下敲入的点按小数点处理', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper language="de-DE">
        <AmountInput scale={1} precision={3} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.type(input, '1.234');
    expect(input).toHaveValue('1,234');
    expect(onChange).toHaveBeenLastCalledWith(1.234);
  });

  test('ar-EG 展示本地数字后可以继续编辑', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper language="ar-EG">
        <AmountInput defaultValue={123456} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole<HTMLInputElement>('spinbutton');
    const shown = formatDisplayAmount(1234.56, 'ar-EG', 2, false);
    expect(input).toHaveValue(shown);
    await user.click(input);
    expect(input).toHaveValue(shown);
    await user.type(input, '٧');
    expect(input).toHaveValue(`${shown}٧`);
    expect(onChange).toHaveBeenLastCalledWith(123457);

    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue(formatDisplayAmount(1234.57, 'ar-EG', 2, false));
    });
  });

  test('changeOnBlur 在失焦后才回传记账金额', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onDisplayChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput
          defaultValue={1000}
          changeOnBlur
          onChange={onChange}
          onDisplayChange={onDisplayChange}
        />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    expect(onDisplayChange).toHaveBeenLastCalledWith(null);
    await user.type(input, '25.5');
    expect(onDisplayChange).toHaveBeenLastCalledWith(25.5);
    expect(onChange).not.toHaveBeenCalled();

    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('25.50');
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(2550);
  });

  test('allowEmpty 为 false 时清空后失焦恢复原值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1234} allowEmpty={false} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.clear(input);
    expect(input).toHaveValue('');
    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('12.34');
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  test('键盘步进默认增减 1 个展示单位', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1234} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('13.34');
    expect(onChange).toHaveBeenLastCalledWith(1334);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(input).toHaveValue('11.34');
    expect(onChange).toHaveBeenLastCalledWith(1134);
  });

  test('step 使用记账金额', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper language="de-DE">
        <AmountInput defaultValue={1000} rate={7.2} step={50} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('75,6');
    expect(onChange).toHaveBeenLastCalledWith(1050);
    await user.tab();
    await waitFor(() => {
      expect(input).toHaveValue('75,60');
    });
    expect(onChange).toHaveBeenLastCalledWith(1050);
  });

  test('空输入框也能步进', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput step={100} onChange={onChange} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('1');
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  test('只聚焦再失焦不会因往返换算改动金额', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={12345} precision={0} onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('spinbutton'));
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
  });

  test('非法 rate 时停用输入框并警告', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <Wrapper>
        <AmountInput value={1000} rate={0} />
      </Wrapper>,
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toBeDisabled();
    expect(input).toHaveValue('');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('rate'));
    warn.mockRestore();
  });

  test('max 小于 min 时忽略上下限并警告', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Wrapper>
        <AmountInput defaultValue={1500} min={2000} max={1000} onChange={onChange} />
      </Wrapper>,
    );

    await user.click(screen.getByRole('spinbutton'));
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('max'));
    warn.mockRestore();
  });

  test('可放进 Form.Item 并提交记账金额', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Wrapper>
        <Form onFinish={onFinish}>
          <Form.Item name="amount" label="金额" initialValue={1234}>
            <AmountInput />
          </Form.Item>
          <Button htmlType="submit">提交</Button>
        </Form>
      </Wrapper>,
    );

    expect(screen.getByRole('spinbutton')).toHaveValue('12.34');
    await user.click(screen.getByRole('button', { name: /提\s*交/ }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledWith({ amount: 1234 });
    });
  });

  test('H5 跟随全局默认尺寸，不单独改成 large', () => {
    const { container } = render(
      <Wrapper isMobile>
        <AmountInput value={100} />
      </Wrapper>,
    );

    expect(container.querySelector('.ant-input-number-lg')).toBeNull();
  });
});

describe('measureClampHintLeft', () => {
  function layout(direction: 'ltr' | 'rtl', inputWidth: number) {
    const wrap = document.createElement('div');
    const input = document.createElement('input');
    const measure = document.createElement('span');
    const hint = document.createElement('span');
    wrap.append(input, measure, hint);
    document.body.append(wrap);
    input.style.direction = direction;
    input.style.textAlign = 'start';
    const place = (element: HTMLElement, left: number, width: number) => {
      element.getBoundingClientRect = () => new DOMRect(left, 0, width, 30);
    };
    place(wrap, 0, 300);
    place(input, 20, inputWidth);
    place(measure, 0, 40);
    place(hint, 0, 50);
    const left = measureClampHintLeft(wrap, input, measure, hint);
    wrap.remove();
    return left;
  }

  test('从左到右时提示在数字右侧', () => {
    expect(layout('ltr', 200)).toBe(72);
  });

  test('从右到左时提示在数字左侧', () => {
    expect(layout('rtl', 200)).toBe(118);
  });

  test('空间不足时隐藏提示', () => {
    expect(layout('ltr', 80)).toBeNull();
    expect(layout('rtl', 80)).toBeNull();
  });
});
