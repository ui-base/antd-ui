import { ConfigProvider, I18N_LANGUAGES } from '@antd-ui/config-provider';
import { render } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { formatDisplayAmount } from '../src/format';
import { renderHook } from '@testing-library/react';
import { AmountInput, AmountText, formatAmount, useFormatAmount } from '../src/index';
import type { AmountTextProps } from '../src/index';

function show(props: AmountTextProps, language = 'zh-CN') {
  const { container } = render(
    <ConfigProvider language={language} isMobile={false}>
      <AmountText {...props} />
    </ConfigProvider>,
  );
  return container.querySelector('.antd-ui-amount-text') as HTMLElement;
}

describe('formatAmount', () => {
  test('默认按 100 缩放并带千分位', () => {
    expect(formatAmount(123456)).toBe('1,234.56');
    expect(formatAmount(123456, { currency: 'CNY' })).toBe('¥1,234.56');
    expect(formatAmount(123456, { currency: 'CNY', grouped: false })).toBe('¥1234.56');
    expect(formatAmount(1000, { rate: 7.2 })).toBe('72.00');
    expect(formatAmount(12.5, { scale: 1, trimTrailingZeros: true })).toBe('12.5');
    expect(formatAmount(12, { scale: 1, trimTrailingZeros: true })).toBe('12');
  });

  test('币种决定默认小数位和符号', () => {
    expect(formatAmount(150000, { currency: 'JPY' })).toBe('¥1,500');
    expect(formatAmount(150000, { currency: 'JPY', precision: 1 })).toBe('¥1,500.0');
    expect(formatAmount(1500, { currency: 'USD', currencyDisplay: 'code' })).toBe(
      'USD\u00a015.00',
    );
    expect(formatAmount(1500, { currency: 'points' })).toBe('POINTS\u00a015.00');
  });

  test('符号位置跟随语言，也可指定', () => {
    expect(formatAmount(123456, { currency: 'EUR', language: 'de_DE' })).toBe(
      '1.234,56\u00a0€',
    );
    expect(
      formatAmount(-1500, {
        currency: 'EUR',
        language: 'de-DE',
        symbolPosition: 'before',
      }),
    ).toBe('-€15,00');
    expect(formatAmount(1500, { symbol: '元', symbolPosition: 'after' })).toBe(
      '15.00\u00a0元',
    );
    expect(formatAmount(1500, { currency: 'CNY', symbol: '$' })).toBe('$15.00');
    expect(formatAmount(-1500, { currency: 'CNY', symbol: false })).toBe('-15.00');
  });

  test('正负号按舍入后的金额判断', () => {
    expect(formatAmount(-1500, { currency: 'CNY' })).toBe('-¥15.00');
    expect(formatAmount(1500, { signDisplay: 'exceptZero' })).toBe('+15.00');
    expect(formatAmount(0, { signDisplay: 'exceptZero' })).toBe('0.00');
    expect(formatAmount(0, { signDisplay: 'always' })).toBe('+0.00');
    expect(formatAmount(-1500, { signDisplay: 'never' })).toBe('15.00');
    expect(formatAmount(-0.1)).toBe('0.00');
  });

  test('自定义符号只按靠近数字的一端决定间距', () => {
    expect(formatAmount(1500, { symbol: 'US$' })).toBe('US$15.00');
    expect(formatAmount(1500, { symbol: 'Rs.' })).toBe('Rs.\u00a015.00');
    expect(formatAmount(1500, { symbol: 'USDT' })).toBe('USDT\u00a015.00');
  });

  test('无法识别的语言给出警告', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(formatAmount(1500, { language: 'nope' })).toBe('15.00');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  test('非法参数', () => {
    expect(() => formatAmount(1, { scale: 0 })).toThrow(RangeError);
    expect(formatAmount(Number.NaN)).toBe('');
  });

  test('所有语言下数字与 AmountInput 一致', () => {
    for (const language of I18N_LANGUAGES) {
      const digits = formatDisplayAmount(1234567.5, language, 2, true);
      for (const symbolPosition of ['auto', 'before', 'after'] as const) {
        for (const value of [123456750, -123456750]) {
          const text = formatAmount(value, { language, currency: 'USD', symbolPosition });
          expect(text, language).toContain(digits);
          expect(text.trim(), language).toBe(text);
          if (symbolPosition !== 'auto') {
            expect(text.search(/\$|USD/) < text.indexOf(digits), language).toBe(
              symbolPosition === 'before',
            );
          }
        }
      }
    }
  });
});

describe('AmountText', () => {
  test('分段渲染并支持语义化样式', () => {
    const root = show({
      value: -123456,
      currency: 'CNY',
      prefix: '约',
      suffix: '/月',
      className: 'a',
      classNames: { root: 'b', fraction: 'small' },
      styles: { symbol: { fontSize: '12px' } },
    });
    expect(root.textContent).toBe('约-¥1,234.56/月');
    expect(root.className).toBe('antd-ui-amount-text a b');
    expect(root.querySelector('.small')?.textContent).toBe('.56');
    expect(
      (root.querySelector('.antd-ui-amount-text-symbol') as HTMLElement).style.fontSize,
    ).toBe('12px');
  });

  test('跟随当前语言', () => {
    expect(show({ value: 123456, currency: 'EUR' }, 'de-DE').textContent).toBe(
      '1.234,56\u00a0€',
    );
  });

  test('自定义符号节点和隐藏符号', () => {
    expect(show({ value: 100, symbol: <i>币</i> }).querySelector('i')?.textContent).toBe(
      '币',
    );
    expect(show({ value: 100, currency: 'CNY', symbol: false }).textContent).toBe('1.00');
  });

  test('按正负着色', () => {
    expect(show({ value: 100 }).style.color).toBe('');
    expect(show({ value: 0, colored: true }).style.color).toBe('');
    const up = show({ value: 100, colored: true }).style.color;
    const down = show({ value: -100, colored: true }).style.color;
    expect(up).not.toBe('');
    expect(down).not.toBe('');
    expect(up).not.toBe(down);
    expect(show({ value: -100, colored: { negative: 'blue' } }).style.color).toBe('blue');
  });

  test('超出容器宽度时缩小字号', () => {
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const inner = this.classList.contains('antd-ui-amount-text-content');
        const ratio = Number.parseFloat(this.style.fontSize) || 1;
        return { width: inner ? 160 * ratio : 120 } as DOMRect;
      });
    const shrink = (autoShrink?: boolean | number) =>
      show({ value: 100, autoShrink }).querySelector<HTMLElement>(
        '.antd-ui-amount-text-content',
      )?.style.fontSize;
    expect(shrink()).toBeUndefined();
    expect(shrink(true)).toBe('0.75em');
    expect(shrink(0.8)).toBe('0.8em');
    rect.mockRestore();
  });

  test('接受数字字符串，无法识别时警告', () => {
    expect(show({ value: ' 1234 ' }).textContent).toBe('12.34');
    expect(formatAmount('-12.5', { scale: 1 })).toBe('-12.50');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(show({ value: '' }).textContent).toBe('-');
    expect(warn).not.toHaveBeenCalled();
    expect(show({ value: '1,234' }).textContent).toBe('-');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('1,234'));
    warn.mockRestore();
  });

  test('隐藏正负号时不着色', () => {
    expect(show({ value: -100, colored: true, signDisplay: 'never' }).style.color).toBe(
      '',
    );
  });

  test('指定符号位置时固定从左到右', () => {
    const root = show(
      { value: -100, currency: 'EUR', symbolPosition: 'before' },
      'ar-EG',
    );
    expect(root.querySelector('.antd-ui-amount-text-fixed')?.getAttribute('dir')).toBe(
      'ltr',
    );
    expect(
      formatAmount(-1500, {
        currency: 'EUR',
        language: 'nl-NL',
        symbolPosition: 'before',
      }),
    ).toBe('-€\u00a015,00');
  });

  test('空值和非法参数显示 fallback', () => {
    expect(show({ value: null }).textContent).toBe('-');
    expect(show({ fallback: '暂无' }).textContent).toBe('暂无');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(show({ value: 100, scale: 0 }).textContent).toBe('-');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[AmountText] scale'));
    warn.mockRestore();
  });
});

describe('共享金额配置', () => {
  test('输入和展示共享配置，自身参数优先', () => {
    const { container } = render(
      <ConfigProvider
        language="zh-CN"
        isMobile={false}
        amount={{ scale: 100, rate: 2, currency: 'JPY', precision: 1 }}
      >
        <AmountInput value={1000} />
        <AmountText value={1000} />
        <AmountText value={1000} rate={1} />
        <AmountText value={1000} currency="KWD" />
        <ConfigProvider amount={{ rate: 3 }}>
          <AmountText value={1000} />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(container.querySelector('input')).toHaveValue('20.0');
    expect(
      [...container.querySelectorAll('.antd-ui-amount-text')].map((el) => el.textContent),
    ).toEqual(['¥20.0', '¥10.0', expect.stringContaining('20.000'), '¥30.0']);
  });

  test('useFormatAmount 跟随语言和共享配置', () => {
    const { result } = renderHook(() => useFormatAmount({ signDisplay: 'exceptZero' }), {
      wrapper: ({ children }) => (
        <ConfigProvider
          language="de-DE"
          isMobile={false}
          amount={{ rate: 2, currency: 'EUR' }}
        >
          {children}
        </ConfigProvider>
      ),
    });
    expect(result.current(1000)).toBe('+20,00\u00a0€');
    expect(result.current(1000, { rate: 1, language: 'en-US', symbol: false })).toBe(
      '+10.00',
    );
  });
});
