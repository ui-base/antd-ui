import type { InputNumberProps } from 'antd';
import type { CSSProperties, FocusEventHandler } from 'react';

/** 数量值。清空时为 `null`。 */
export type QuantityInputValue = number | null;

/** `QuantityInput` 语义化节点。 */
export type QuantityInputSemanticName = 'root' | 'decrease' | 'input' | 'increase';

/** `QuantityInput` 自身 props。可直接放进 `Form.Item`。 */
export type OwnProps = {
  /** 当前数量。受控时传入。 */
  value?: QuantityInputValue;
  /**
   * 非受控初始数量。未传时取 `min`。
   */
  defaultValue?: QuantityInputValue;
  /** 数量变化时触发。清空时为 `null`。 */
  onChange?: (value: QuantityInputValue) => void;
  /**
   * 最小值。
   * 默认值：`1`
   */
  min?: number;
  /** 最大值。未传时不限制上限。 */
  max?: number;
  /**
   * 步进。加减按钮与失焦对齐都按该值。
   * 默认值：`1`
   */
  step?: number;
  /**
   * 小数精度。未传时按 `step` 的小数位数。
   */
  precision?: number;
  /** 禁用。 */
  disabled?: boolean;
  /**
   * 只读。仍显示当前值，加减按钮不可用。
   * 默认值：`false`
   */
  readOnly?: boolean;
  /** 尺寸。未传时 H5 使用 `large`，PC 使用 `middle`。 */
  size?: InputNumberProps['size'];
  /** 校验状态。 */
  status?: InputNumberProps['status'];
  /** 形态变体。 */
  variant?: InputNumberProps['variant'];
  /** 占位文字。 */
  placeholder?: string;
  /** 输入框 `id`，便于 `Form.Item` 关联 label。 */
  id?: string;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<QuantityInputSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<QuantityInputSemanticName, CSSProperties>>;
  /**
   * 失焦后再把输入值交给 `onChange`。
   * 默认值：`false`
   */
  changeOnBlur?: boolean;
  /**
   * 是否允许清空。为 `false` 时，失焦会回到最近一次有效值或 `min`。
   * 默认值：`false`
   */
  allowEmpty?: boolean;
  /**
   * 键盘上下键步进。
   * 默认值：`true`
   */
  keyboard?: boolean;
  /** 自动聚焦。 */
  autoFocus?: boolean;
  /** 失焦。 */
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /** 聚焦。 */
  onFocus?: FocusEventHandler<HTMLInputElement>;
};
