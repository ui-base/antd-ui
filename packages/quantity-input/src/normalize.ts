/** 将非法 `step` 回退为 `1`。 */
export function resolveStep(step: number | undefined): number {
  if (step == null || !Number.isFinite(step) || step <= 0) {
    return 1;
  }
  return step;
}

/**
 * 将非法 `min` 回退为 `1`。
 * 电商数量默认从 1 起。
 */
export function resolveMin(min: number | undefined): number {
  if (min == null || !Number.isFinite(min)) {
    return 1;
  }
  return min;
}

/** 未传 `precision` 时，按 `step` 的小数位数。 */
export function resolvePrecision(precision: number | undefined, step: number): number {
  if (precision != null && Number.isFinite(precision) && precision >= 0) {
    return Math.floor(precision);
  }

  const text = String(step);
  const scientific = /e-(\d+)$/i.exec(text);
  if (scientific?.[1]) {
    return Number(scientific[1]);
  }

  const index = text.indexOf('.');
  return index === -1 ? 0 : text.length - index - 1;
}

/** 按精度四舍五入，减轻浮点误差。 */
export function roundToPrecision(value: number, precision: number): number {
  if (precision <= 0) {
    return Math.round(value);
  }
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** 把数值夹在 `[min, max]`。`max` 小于 `min` 时按 `min` 处理。 */
export function clampQuantity(
  value: number,
  min: number,
  max: number | undefined,
): number {
  const safeMax = max != null && Number.isFinite(max) ? Math.max(max, min) : undefined;
  let next = value;
  if (next < min) {
    next = min;
  }
  if (safeMax != null && next > safeMax) {
    next = safeMax;
  }
  return next;
}

/**
 * 对齐到 `min + n * step`，并夹在 `[min, max]`。
 * 对齐后若超过上限，回退一档。
 */
export function snapQuantity(
  value: number,
  min: number,
  max: number | undefined,
  step: number,
  precision: number,
): number {
  const safeMax = max != null && Number.isFinite(max) ? Math.max(max, min) : undefined;
  let next = clampQuantity(value, min, safeMax);
  const steps = Math.round((next - min) / step);
  next = roundToPrecision(min + steps * step, precision);
  if (safeMax != null && next > safeMax) {
    next = roundToPrecision(min + (steps - 1) * step, precision);
  }
  return clampQuantity(next, min, safeMax);
}

/** 当前值是否还能再减一档。空值视为已到下限。 */
export function canDecrease(value: number | null, min: number, step: number): boolean {
  if (value == null) {
    return false;
  }
  return value - step >= min - Number.EPSILON;
}

/** 当前值是否还能再加一档。空值时加号会落到 `min`。 */
export function canIncrease(
  value: number | null,
  min: number,
  max: number | undefined,
  step: number,
): boolean {
  const safeMax = max != null && Number.isFinite(max) ? Math.max(max, min) : undefined;
  if (value == null) {
    return safeMax == null || min <= safeMax + Number.EPSILON;
  }
  if (safeMax == null) {
    return true;
  }
  return value + step <= safeMax + Number.EPSILON;
}
