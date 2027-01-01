import type { PaginationProps, TablePaginationConfig, TableProps } from 'antd';

export const DEFAULT_TABLE_PAGE_SIZE = 10;

/** 把表格 `pagination` 收成配置对象。`false` 表示不分页。 */
export function resolveTablePagination<RecordType extends object>(
  pagination: TableProps<RecordType>['pagination'],
): TablePaginationConfig | false {
  if (pagination === false) {
    return false;
  }
  return pagination ?? {};
}

/** 未传 `total` 时，用当前 `dataSource` 长度。 */
export function resolvePaginationTotal(
  pagination: TablePaginationConfig,
  dataSourceLength: number,
): number {
  return pagination.total ?? dataSourceLength;
}

/**
 * 手机分页的左右位置。
 * 传入 `align` 时按 `align`；否则跟表格 `placement`，默认居中。
 */
export function resolveMobilePaginationAlign(
  pagination: TablePaginationConfig,
): NonNullable<PaginationProps['align']> {
  if (pagination.align) {
    return pagination.align;
  }
  const placement =
    pagination.placement?.find((item) => item.includes('bottom')) ??
    pagination.placement?.[0];
  if (placement?.endsWith('Start')) {
    return 'start';
  }
  if (placement?.endsWith('End')) {
    return 'end';
  }
  return 'center';
}

/** 未指定位置时，分页放在表格下方中间。 */
export function withCenteredPagination(
  pagination: TablePaginationConfig | false,
): TablePaginationConfig | false {
  if (pagination === false) {
    return false;
  }
  if (pagination.placement) {
    return pagination;
  }
  return {
    ...pagination,
    placement: ['bottomCenter'],
  };
}
