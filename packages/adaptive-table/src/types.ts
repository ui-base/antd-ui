import type { TableProps } from 'antd';
import type { Key, ReactNode } from 'react';

/** 手机上中间可横滑的列区间，两端都包含。 */
export type MobileXScroll = readonly [start: number, end: number];

/** 拖动行排序的额外配置。`rowDrag` 为 `true` 时使用默认值。 */
export type RowDragConfig<RecordType extends object = Record<string, unknown>> = {
  /**
   * 手柄列宽度。
   * 默认值：电脑 `48`，手机 `56`
   */
  columnWidth?: number | string;
  /** 手柄列标题。默认不显示文字。 */
  columnTitle?: ReactNode;
  /**
   * 为 `true` 时整表不能拖。传入函数时，返回 `true` 的行不能拖。
   * 默认值：`false`
   */
  disabled?: boolean | ((record: RecordType, index: number) => boolean);
  /** 手柄的无障碍名称。未传时使用内置文案。 */
  handleLabel?: ReactNode;
};

/** 一次拖动排序的结果信息。 */
export type RowDragEndInfo = {
  activeKey: Key;
  overKey: Key;
  activeIndex: number;
  overIndex: number;
};

/** `AdaptiveTable` 自身 props。透传 antd `Table`，并补充 H5 横向滚动、拖动行排序和 sticky 容器。 */
export type OwnProps<RecordType extends object = Record<string, unknown>> =
  TableProps<RecordType> & {
    /**
     * 手机上中间可横滑的列区间。下标从 0 开始，只计算 `columns`，两端都包含。
     * `start` 之前的列钉在左侧，`end` 之后的列钉在右侧。中间列宽度随剩余空间伸缩。
     * 不传时整表横滑，不按区间固定列。电脑上忽略。
     */
    mobileXScroll?: MobileXScroll;
    /**
     * 打开后可拖动手柄调整行顺序。`true` 使用默认手柄列；传入对象可改宽度、标题和禁用规则。
     * 默认值：`false`
     */
    rowDrag?: boolean | RowDragConfig<RecordType>;
    /** 拖动结束且位置变化时触发，第一个参数是排好序的新数组。 */
    onRowDragEnd?: (dataSource: RecordType[], info: RowDragEndInfo) => void;
  };
