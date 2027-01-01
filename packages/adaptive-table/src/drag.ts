import type { TableProps } from 'antd';
import type { Key } from 'react';
import type { RowDragConfig, RowDragEndInfo } from './types';

export const DRAG_COLUMN_KEY = 'antd-ui-adaptive-table-drag';

export const DEFAULT_DRAG_COLUMN_WIDTH = 48;

export const MOBILE_DRAG_COLUMN_WIDTH = 56;

/** 把 `rowDrag` 收成配置。未开启时返回 `undefined`。 */
export function resolveRowDragConfig<RecordType extends object>(
  rowDrag: boolean | RowDragConfig<RecordType> | undefined,
): RowDragConfig<RecordType> | undefined {
  if (!rowDrag) {
    return undefined;
  }
  return rowDrag === true ? {} : rowDrag;
}

/** 读取行 key，规则与 antd `Table` 默认一致。 */
export function readRowKey<RecordType extends object>(
  record: RecordType,
  index: number,
  rowKey: TableProps<RecordType>['rowKey'],
): Key {
  if (typeof rowKey === 'function') {
    return rowKey(record, index);
  }
  if (typeof rowKey === 'string' || typeof rowKey === 'number') {
    const value = (record as Record<string, unknown>)[String(rowKey)];
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
  }
  const fallback = (record as { key?: Key }).key;
  return fallback ?? index;
}

/** 当前行是否禁止拖动。 */
export function isRowDragDisabled<RecordType extends object>(
  config: RowDragConfig<RecordType>,
  record: RecordType,
  index: number,
): boolean {
  if (config.disabled === true) {
    return true;
  }
  if (typeof config.disabled === 'function') {
    return config.disabled(record, index);
  }
  return false;
}

/** 按起止下标移动一行，返回新数组。 */
export function moveRow<RecordType>(
  dataSource: readonly RecordType[],
  from: number,
  to: number,
): RecordType[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= dataSource.length ||
    to >= dataSource.length
  ) {
    return dataSource.slice();
  }

  const next = dataSource.slice();
  const [item] = next.splice(from, 1);
  if (item === undefined) {
    return dataSource.slice();
  }
  next.splice(to, 0, item);
  return next;
}

/** 根据拖动前后的 key 计算新数据和回调信息。位置没变时返回 `undefined`。 */
export function resolveRowDragEnd<RecordType extends object>(
  dataSource: readonly RecordType[],
  rowKey: TableProps<RecordType>['rowKey'],
  activeId: Key,
  overId: Key | undefined,
): { dataSource: RecordType[]; info: RowDragEndInfo } | undefined {
  if (overId == null || activeId === overId) {
    return undefined;
  }

  const activeIndex = dataSource.findIndex(
    (record, index) => String(readRowKey(record, index, rowKey)) === String(activeId),
  );
  const overIndex = dataSource.findIndex(
    (record, index) => String(readRowKey(record, index, rowKey)) === String(overId),
  );
  if (activeIndex < 0 || overIndex < 0 || activeIndex === overIndex) {
    return undefined;
  }

  return {
    dataSource: moveRow(dataSource, activeIndex, overIndex),
    info: {
      activeKey: readRowKey(dataSource[activeIndex]!, activeIndex, rowKey),
      overKey: readRowKey(dataSource[overIndex]!, overIndex, rowKey),
      activeIndex,
      overIndex,
    },
  };
}
