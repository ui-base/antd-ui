import { describe, expect, test } from 'vitest';
import {
  isRowDragDisabled,
  moveRow,
  readRowKey,
  resolveRowDragConfig,
  resolveRowDragEnd,
} from '../src/drag';

const rows = [
  { key: '1', name: '订单 A' },
  { key: '2', name: '订单 B' },
  { key: '3', name: '订单 C' },
];

describe('resolveRowDragConfig', () => {
  test('true 时返回空配置，false 时关闭', () => {
    expect(resolveRowDragConfig(true)).toEqual({});
    expect(resolveRowDragConfig(false)).toBeUndefined();
    expect(resolveRowDragConfig({ columnWidth: 64 })).toEqual({ columnWidth: 64 });
  });
});

describe('moveRow', () => {
  test('把一行移到新位置', () => {
    expect(moveRow(rows, 0, 2).map((row) => row.key)).toEqual(['2', '3', '1']);
  });
});

describe('resolveRowDragEnd', () => {
  test('按行 key 换位并给出下标', () => {
    const result = resolveRowDragEnd(rows, 'key', '1', '3');
    expect(result?.dataSource.map((row) => row.key)).toEqual(['2', '3', '1']);
    expect(result?.info).toEqual({
      activeKey: '1',
      overKey: '3',
      activeIndex: 0,
      overIndex: 2,
    });
  });

  test('目标为空或位置不变时不返回结果', () => {
    expect(resolveRowDragEnd(rows, 'key', '1', undefined)).toBeUndefined();
    expect(resolveRowDragEnd(rows, 'key', '2', '2')).toBeUndefined();
  });
});

describe('readRowKey', () => {
  test('支持字段名和函数', () => {
    expect(readRowKey(rows[0]!, 0, 'key')).toBe('1');
    expect(readRowKey(rows[1]!, 1, (record) => record.name)).toBe('订单 B');
  });
});

describe('isRowDragDisabled', () => {
  test('支持整表禁用和按行禁用', () => {
    expect(isRowDragDisabled({ disabled: true }, rows[0]!, 0)).toBe(true);
    expect(
      isRowDragDisabled({ disabled: (record) => record.key === '2' }, rows[1]!, 1),
    ).toBe(true);
    expect(isRowDragDisabled({}, rows[0]!, 0)).toBe(false);
  });
});
