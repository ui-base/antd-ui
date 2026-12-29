import { addNumbers, mulDivNumbers, roundRatio } from './decimal';

/**
 * 存储值与展示值互转时用到的参数。未传的项走默认值，`scale` 默认值与 `AmountInput` 一致。
 * `展示值 = 存储值 / scale * rate`。
 */
export type AmountConvertOptions = {
  /**
   * 多少个存储单位等于 1 个主单位。例如存储值以「分」计时为 `100`，已经是主单位时传 `1`。
   * 必须是大于 `0` 的有限数字，否则抛出 `RangeError`。
   * 默认值：`100`
   */
  scale?: number;
  /**
   * 1 个主单位等于多少展示值。例如 1 美元 = 7.2 元时传 `7.2`。
   * 先用 `scale` 把存储值换成主单位，再乘以 `rate`。
   * 必须是大于 `0` 的有限数字，否则抛出 `RangeError`。
   * 默认值：`1`
   */
  rate?: number;
  /**
   * 展示值小数位。
   * 默认值：`2`
   */
  precision?: number;
  /**
   * 存储值小数位。未传时：`scale` 为 `1` 或非整数则跟随展示精度，否则为 `0`。
   */
  valuePrecision?: number;
};

const DEFAULT_SCALE = 100;
const DEFAULT_RATE = 1;
const DEFAULT_PRECISION = 2;
const MAX_PRECISION = 12;

function resolveNonNegativeInt(value: number | undefined, fallback: number): number {
  if (value == null || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return Math.min(MAX_PRECISION, Math.floor(value));
}

/** 是否为大于 `0` 的有限数字。 */
export function isPositiveFactor(value: number): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function resolveFactor(name: string, value: number | undefined, fallback: number) {
  if (value == null) {
    return fallback;
  }
  if (!isPositiveFactor(value)) {
    throw new RangeError(`${name} 必须是大于 0 的有限数字，收到 ${value}`);
  }
  return value;
}

/** 解析 `scale`。未传时为 `100`，非法时抛出 `RangeError`。 */
export function resolveScale(scale: number | undefined): number {
  return resolveFactor('scale', scale, DEFAULT_SCALE);
}

/** 解析 `rate`。未传时为 `1`，非法时抛出 `RangeError`。 */
export function resolveRate(rate: number | undefined): number {
  return resolveFactor('rate', rate, DEFAULT_RATE);
}

/** 将非法展示精度回退为默认值，并限制上限。 */
export function resolvePrecision(
  precision: number | undefined,
  fallback = DEFAULT_PRECISION,
): number {
  return resolveNonNegativeInt(
    precision,
    resolveNonNegativeInt(fallback, DEFAULT_PRECISION),
  );
}

/**
 * 解析存储值小数位。
 * `scale` 为 `1` 或非整数时，默认跟随展示精度；否则默认按整数存储。
 */
export function resolveValuePrecision(
  valuePrecision: number | undefined,
  scale: number,
  precision: number,
): number {
  if (valuePrecision != null && Number.isFinite(valuePrecision) && valuePrecision >= 0) {
    return Math.min(MAX_PRECISION, Math.floor(valuePrecision));
  }
  if (scale === 1 || !Number.isInteger(scale)) {
    return precision;
  }
  return 0;
}

/** 补齐换算参数默认值。`scale` 或 `rate` 非法时抛出 `RangeError`。 */
export function resolveConvertOptions(
  options: AmountConvertOptions = {},
): Required<AmountConvertOptions> {
  const scale = resolveScale(options.scale);
  const precision = resolvePrecision(options.precision);
  return {
    scale,
    rate: resolveRate(options.rate),
    precision,
    valuePrecision: resolveValuePrecision(options.valuePrecision, scale, precision),
  };
}

/**
 * 存储值换成展示值。
 * `展示 = 存储 / scale * rate`，再按展示精度四舍五入。
 * `scale` 默认 `100`，与 `AmountInput` 一致。
 */
export function toDisplayAmount(
  value: number,
  options: AmountConvertOptions = {},
): number {
  const resolved = resolveConvertOptions(options);
  return roundRatio(
    mulDivNumbers(value, resolved.scale, resolved.rate),
    resolved.precision,
  );
}

/**
 * 展示值换成存储值。
 * `存储 = 展示 / rate * scale`，再按存储精度四舍五入。
 * `scale` 默认 `100`，与 `AmountInput` 一致。
 */
export function toStoredAmount(
  display: number,
  options: AmountConvertOptions = {},
): number {
  const resolved = resolveConvertOptions(options);
  return roundRatio(
    mulDivNumbers(display, resolved.rate, resolved.scale),
    resolved.valuePrecision,
  );
}

/** 两个金额相加，并按指定小数位四舍五入。 */
export function addAmount(value: number, delta: number, precision: number): number {
  return roundRatio(addNumbers(value, delta), precision);
}

/** `max` 是否小于 `min`。 */
export function isInvertedRange(
  min: number | undefined,
  max: number | undefined,
): boolean {
  return (
    min != null &&
    max != null &&
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    max < min
  );
}

function assertRange(min: number | undefined, max: number | undefined) {
  if (isInvertedRange(min, max)) {
    throw new RangeError(`max 不能小于 min，收到 min=${min}、max=${max}`);
  }
}

/** 把存储值夹在 `[min, max]`。未传的边界不限制；`max < min` 时抛出 `RangeError`。 */
export function clampStoredAmount(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  assertRange(min, max);
  if (min != null && Number.isFinite(min) && value < min) {
    return min;
  }
  if (max != null && Number.isFinite(max) && value > max) {
    return max;
  }
  return value;
}

/** 存储值是否超出 `[min, max]`。空值不算超出；`max < min` 时抛出 `RangeError`。 */
export function isStoredOutOfRange(
  value: number | null,
  min: number | undefined,
  max: number | undefined,
): boolean {
  assertRange(min, max);
  return value != null && clampStoredAmount(value, min, max) !== value;
}

/** 读取有限数字；否则视为空。 */
export function readAmount(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
