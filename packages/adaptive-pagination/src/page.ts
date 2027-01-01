export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const SIZE_CHANGER_TOTAL = 50;

/** 按总数和每页条数计算总页数，至少为 1。 */
export function getPageCount(total: number, pageSize: number): number {
  if (pageSize <= 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
}

/** 把页码夹在 1 和总页数之间。 */
export function clampPage(page: number, pageCount: number): number {
  if (!Number.isFinite(page)) {
    return 1;
  }
  return Math.min(pageCount, Math.max(1, Math.trunc(page)));
}

/**
 * 是否显示每页条数。
 * 传入 boolean 或配置对象时按传入值。
 * 未传时，总数超过 `totalBoundaryShowSizeChanger` 才显示。
 */
export function resolveShowSizeChanger(
  showSizeChanger: boolean | object | undefined,
  total: number,
  totalBoundaryShowSizeChanger = SIZE_CHANGER_TOTAL,
): boolean {
  if (typeof showSizeChanger === 'boolean') {
    return showSizeChanger;
  }
  if (showSizeChanger) {
    return true;
  }
  return total > totalBoundaryShowSizeChanger;
}

/** 把 `pageSizeOptions` 收成数字列表。 */
export function resolvePageSizeOptions(
  pageSizeOptions: Array<string | number> | undefined,
  pageSize: number,
): number[] {
  const source = pageSizeOptions?.length ? pageSizeOptions : DEFAULT_PAGE_SIZE_OPTIONS;
  const values = source
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item) && item > 0);
  if (!values.includes(pageSize)) {
    values.push(pageSize);
    values.sort((a, b) => a - b);
  }
  return values;
}

/** 未传 `align` 时与电脑端一样居中。 */
export function resolveAlign(
  align: 'start' | 'center' | 'end' | undefined,
): 'start' | 'center' | 'end' {
  return align ?? 'center';
}

/** 超过一页且传入 `showQuickJumper` 时，手机上当前页改成输入框。 */
export function resolveShowQuickJumper(
  showQuickJumper: boolean | object | undefined,
  pageCount: number,
): boolean {
  return Boolean(showQuickJumper) && pageCount > 1;
}

/**
 * 解析跳页输入。
 * 空字符串表示还没填完；非法内容返回 `null`，调用方保持原输入。
 * 数字超过总页数时收成最后一页。
 */
export function parseJumpInput(raw: string, pageCount: number): string | null {
  if (raw === '') {
    return '';
  }
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (value >= pageCount) {
    return String(pageCount);
  }
  return String(value);
}
