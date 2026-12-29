/** 全局共享的金额换算配置，由 `@antd-ui/amount-input` 读取。 */
export type AmountConfig = {
  /** 多少个记账单位等于 1 个主单位。 */
  scale?: number;
  /** 1 个记账主单位等于多少展示金额，通常填汇率。 */
  rate?: number;
  /** 展示小数位。本层设置了 `currency` 且下层换用其他币种时，下层不再继承。 */
  precision?: number;
  /** 展示的币种，填 ISO 4217 代码。 */
  currency?: string;
};

function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

/** 合并上下两层金额配置，下层优先。 */
export function mergeAmountConfig(
  parent: AmountConfig | undefined,
  own: AmountConfig | undefined,
): AmountConfig {
  const switched =
    own?.currency != null &&
    parent?.currency != null &&
    normalizeCode(own.currency) !== normalizeCode(parent.currency);
  return {
    scale: own?.scale ?? parent?.scale,
    rate: own?.rate ?? parent?.rate,
    precision: own?.precision ?? (switched ? undefined : parent?.precision),
    currency: own?.currency ?? parent?.currency,
  };
}
