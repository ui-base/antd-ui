import type { TableColumnGroupType, TableColumnsType, TableColumnType } from 'antd';
import type { MobileXScroll } from './types';

/** 左右固定列未写 `width` 时使用的默认宽度。 */
export const DEFAULT_FIXED_COLUMN_WIDTH = 120;

function isColumnGroup<RecordType extends object>(
  column: TableColumnGroupType<RecordType> | TableColumnType<RecordType>,
): column is TableColumnGroupType<RecordType> {
  return Array.isArray((column as TableColumnGroupType<RecordType>).children);
}

function isHiddenColumn<RecordType extends object>(
  column: TableColumnGroupType<RecordType> | TableColumnType<RecordType>,
): boolean {
  return column.hidden === true;
}

/** 统计参与 `mobileXScroll` 下标的列。隐藏列和分组表头本身不计入。 */
export function countLeafColumns<RecordType extends object>(
  columns: TableColumnsType<RecordType> | undefined,
): number {
  if (!columns) {
    return 0;
  }

  let count = 0;
  for (const column of columns) {
    if (isHiddenColumn(column)) {
      continue;
    }
    if (isColumnGroup(column)) {
      count += countLeafColumns(column.children);
      continue;
    }
    count += 1;
  }
  return count;
}

/**
 * 把 `mobileXScroll` 收成合法闭区间。
 * 起止写反时对调；超出列范围时收到两端。
 */
export function normalizeMobileXScroll(
  range: MobileXScroll,
  columnCount: number,
): [number, number] | undefined {
  if (columnCount <= 0) {
    return undefined;
  }

  let start = Math.trunc(range[0]);
  let end = Math.trunc(range[1]);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return undefined;
  }
  if (start > end) {
    [start, end] = [end, start];
  }

  start = Math.max(0, Math.min(start, columnCount - 1));
  end = Math.max(0, Math.min(end, columnCount - 1));
  return [start, end];
}

function withFixedWidth<RecordType extends object>(
  column: TableColumnType<RecordType>,
  fixed: 'start' | 'end',
): TableColumnType<RecordType> {
  return {
    ...column,
    fixed,
    width: column.width ?? DEFAULT_FIXED_COLUMN_WIDTH,
  };
}

function withoutFixed<RecordType extends object>(
  column: TableColumnType<RecordType>,
): TableColumnType<RecordType> {
  if (column.fixed == null || column.fixed === false) {
    return column;
  }

  const next = { ...column };
  delete next.fixed;
  return next;
}

/**
 * 按 `mobileXScroll` 改写列：区间左侧钉 `start`，右侧钉 `end`，中间列取消固定以便横滑。
 */
export function applyMobileXScroll<RecordType extends object>(
  columns: TableColumnsType<RecordType> | undefined,
  range: MobileXScroll | undefined,
): TableColumnsType<RecordType> | undefined {
  if (!columns || !range) {
    return columns;
  }

  const normalized = normalizeMobileXScroll(range, countLeafColumns(columns));
  if (!normalized) {
    return columns;
  }

  const [start, end] = normalized;
  let leafIndex = 0;

  const walk = (items: TableColumnsType<RecordType>): TableColumnsType<RecordType> =>
    items.map((column) => {
      if (isHiddenColumn(column)) {
        return column;
      }

      if (isColumnGroup(column)) {
        return {
          ...column,
          children: walk(column.children),
        };
      }

      const index = leafIndex;
      leafIndex += 1;

      if (index < start) {
        return withFixedWidth(column, 'start');
      }
      if (index > end) {
        return withFixedWidth(column, 'end');
      }
      return withoutFixed(column);
    });

  return walk(columns);
}
