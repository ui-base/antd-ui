import { mergeAmountConfig, useConfig } from '@antd-ui/config-provider';
import type { AmountConfig } from '@antd-ui/config-provider';
import { useCallback } from 'react';
import { formatAmount } from './format-amount';
import type { AmountTextValue, FormatAmountOptions } from './format-amount';

/** 读取与 `ConfigProvider` 合并后的换算配置。 */
export function useAmountConfig(own: AmountConfig): AmountConfig {
  return mergeAmountConfig(useConfig().amount, own);
}

function definedOnly<T extends object>(options: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(options ?? {}).filter(([, value]) => value != null),
  ) as Partial<T>;
}

/**
 * 返回跟随当前语言和 `ConfigProvider` 的 `amount` 配置 的 `formatAmount`。
 * `defaults` 是这个函数的默认参数，单次调用传入的参数优先。
 */
export function useFormatAmount(
  defaults?: FormatAmountOptions,
): (value: AmountTextValue | undefined, options?: FormatAmountOptions) => string {
  const { language, amount: shared } = useConfig();
  const {
    scale,
    rate,
    precision,
    currency,
    currencyDisplay,
    symbolPosition,
    signDisplay,
    grouped,
    trimTrailingZeros,
    symbol,
    language: defaultLanguage,
  } = defaults ?? {};

  return useCallback(
    (value, options) => {
      const base: FormatAmountOptions = {
        currencyDisplay,
        symbolPosition,
        signDisplay,
        grouped,
        trimTrailingZeros,
        symbol,
        language: defaultLanguage ?? language,
        ...mergeAmountConfig(shared, { scale, rate, precision, currency }),
      };
      return formatAmount(value, {
        ...base,
        ...definedOnly(options),
        ...mergeAmountConfig(base, options ?? {}),
      });
    },
    [
      language,
      shared,
      scale,
      rate,
      precision,
      currency,
      currencyDisplay,
      symbolPosition,
      signDisplay,
      grouped,
      trimTrailingZeros,
      symbol,
      defaultLanguage,
    ],
  );
}
