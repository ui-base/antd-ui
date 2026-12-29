/** 从 ISO 4217 币种解析出的展示信息。 */
export type CurrencyMeta = {
  /** 货币符号。解析失败时回退为币种代码。 */
  symbol?: string;
  /** 该币种常用小数位。 */
  precision?: number;
};

/**
 * 按语言解析币种符号和小数位。
 * 非法币种代码时只回传代码本身，不抛错。
 */
export function resolveCurrencyMeta(
  currency: string | undefined,
  language: string,
): CurrencyMeta {
  if (currency == null) {
    return {};
  }

  const code = currency.trim().toUpperCase();
  if (code === '') {
    return {};
  }

  try {
    const format = new Intl.NumberFormat(language, {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    });
    const symbol =
      format.formatToParts(0).find((part) => part.type === 'currency')?.value ?? code;
    return {
      symbol,
      precision: format.resolvedOptions().maximumFractionDigits,
    };
  } catch {
    return { symbol: code };
  }
}
