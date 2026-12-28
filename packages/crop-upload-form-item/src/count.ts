import type { CropUploadValue } from '@antd-ui/crop-upload';

/** 把字段值规范成地址列表。 */
export function toValues(value: CropUploadValue | undefined): string[] {
  if (value == null || value === '') return [];
  return Array.isArray(value) ? value : [value];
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
