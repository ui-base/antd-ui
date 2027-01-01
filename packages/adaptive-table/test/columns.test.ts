import { describe, expect, test } from 'vitest';
import {
  applyMobileXScroll,
  countLeafColumns,
  DEFAULT_FIXED_COLUMN_WIDTH,
  normalizeMobileXScroll,
} from '../src/columns';

const columns = [
  { title: '名称', dataIndex: 'name' },
  { title: '状态', dataIndex: 'status' },
  { title: '金额', dataIndex: 'amount' },
  { title: '时间', dataIndex: 'time' },
  { title: '操作', dataIndex: 'action', width: 88 },
];

describe('countLeafColumns', () => {
  test('隐藏列和分组表头不计入下标', () => {
    expect(
      countLeafColumns([
        { title: '名称', dataIndex: 'name' },
        { title: '隐藏', dataIndex: 'hidden', hidden: true },
        {
          title: '明细',
          children: [
            { title: '状态', dataIndex: 'status' },
            { title: '金额', dataIndex: 'amount' },
          ],
        },
      ]),
    ).toBe(3);
  });
});

describe('normalizeMobileXScroll', () => {
  test('起止写反时对调，并收到列范围内', () => {
    expect(normalizeMobileXScroll([3, 1], 5)).toEqual([1, 3]);
    expect(normalizeMobileXScroll([-2, 9], 5)).toEqual([0, 4]);
  });
});

describe('applyMobileXScroll', () => {
  test('区间外的列分别钉在左右，中间列取消固定', () => {
    const next = applyMobileXScroll(
      [
        { title: '名称', dataIndex: 'name', fixed: 'end' },
        { title: '状态', dataIndex: 'status', fixed: 'start' },
        { title: '金额', dataIndex: 'amount' },
        { title: '时间', dataIndex: 'time' },
        { title: '操作', dataIndex: 'action', width: 88 },
      ],
      [1, 3],
    );

    expect(next?.[0]).toMatchObject({
      dataIndex: 'name',
      fixed: 'start',
      width: DEFAULT_FIXED_COLUMN_WIDTH,
    });
    expect(next?.[1]).toMatchObject({ dataIndex: 'status' });
    expect(next?.[1]).not.toHaveProperty('fixed');
    expect(next?.[3]).toMatchObject({ dataIndex: 'time' });
    expect(next?.[3]).not.toHaveProperty('fixed');
    expect(next?.[4]).toMatchObject({
      dataIndex: 'action',
      fixed: 'end',
      width: 88,
    });
  });

  test('不传区间时保持原列', () => {
    expect(applyMobileXScroll(columns, undefined)).toBe(columns);
  });
});
