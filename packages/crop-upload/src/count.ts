import type { CropUploadValue } from './types.ts';

/** 把字段值规范成地址列表。 */
export function toValues(value: CropUploadValue | undefined): string[] {
  if (value == null || value === '') return [];
  return Array.isArray(value) ? value : [value];
}

/** 单张时写回地址，多张时写回列表。 */
export function fromValues(
  values: string[],
  maxCount: number,
): CropUploadValue | undefined {
  if (maxCount === 1) return values[0];
  return values;
}

/** 归一化最少 / 最多张数。`maxCount` 不会小于 `minCount`。 */
export function resolveCountLimits(minCount?: number, maxCount?: number) {
  const min = Math.max(0, minCount ?? 0);
  const max = Math.max(maxCount ?? 1, min, 1);
  return {
    minCount: min,
    maxCount: max,
    list: max > 1,
  };
}

/** 当前张数仍大于最少保留数时，才允许再删一张。 */
export function canRemoveCount(count: number, minCount: number): boolean {
  return count > minCount;
}
