import type { InputNumberProps } from 'antd';
import type { CSSProperties, FocusEventHandler, ReactNode } from 'react';

/** 金额。清空时为 `null`。 */
export type AmountInputValue = number | null;

/**
 * 超出上下限时的处理时机。
 * `blur` 失焦夹紧，`change` 输入时夹紧，`false` 不夹紧。
 */
export type AmountInputClamp = 'blur' | 'change' | false;

/**
 * `AmountInput` 自身 props。可直接放进 `Form.Item`。
 * `value` / `defaultValue` / `min` / `max` / `step` 都是记账金额。
 */
export type OwnProps = {
  /** 当前记账金额。受控时传入。 */
  value?: AmountInputValue;
  /** 非受控初始记账金额。 */
  defaultValue?: AmountInputValue;
  /** 记账金额变化时触发。清空时为 `null`。 */
  onChange?: (value: AmountInputValue) => void;
  /** 输入或步进使展示金额变化时触发。清空时为 `null`。 */
  onDisplayChange?: (value: AmountInputValue) => void;
  /**
   * 多少个记账单位等于 1 个主单位。
   * 默认按「分」记账，`value={1234}` 显示 `12.34`；记账金额已经是主单位时传 `1`。
   * 默认值固定，不随 `currency` 变化。
   * 传入 `0`、负数或非有限数字时，输入框停用并给出警告。
   * 默认值：`100`
   */
  scale?: number;
  /**
   * 1 个记账主单位等于多少展示金额，通常填汇率。
   * 例如记账用美元、输入框显示人民币，1 美元 = 7.2 元，就传 `7.2`。
   *
   * 换算分两步：先用 `scale` 把记账金额换成主单位，再乘以 `rate`。
   * `value={1000}`、`scale={100}`、`rate={7.2}` 时：1000 美分 → 10 美元 → 显示 72 元。
   * 用户输入时反向换算：输入 36 元 → 5 美元 → 回传 `500`。
   * 记账和展示是同一币种时不用传。
   * 传入 `0`、负数或非有限数字时，输入框停用并给出警告。
   * 默认值：`1`
   */
  rate?: number;
  /**
   * 展示小数位。未传时：有 `currency` 则跟随币种，否则为 `2`。
   */
  precision?: number;
  /**
   * 记账金额小数位。未传时：`scale` 为 `1` 或非整数则跟随展示精度，否则为 `0`。
   */
  valuePrecision?: number;
  /**
   * 输入框展示的币种，填 ISO 4217 代码，如 `CNY`、`JPY`。
   * 只用来提供默认的货币符号和小数位，符号跟随当前语言。
   * 它不影响 `scale`，也不做币种换算，需要换算时请传 `rate`。
   */
  currency?: string;
  /** 展示币种符号。未传 `prefix` 时作为前缀。 */
  symbol?: ReactNode;
  /** 输入框前缀。优先于 `symbol` 和 `currency` 解析出的符号。 */
  prefix?: ReactNode;
  /** 输入框后缀，例如币种代码。 */
  suffix?: ReactNode;
  /** 最小记账金额。未传时不限制下限，允许负数。 */
  min?: number;
  /** 最大记账金额。未传时不限制上限。小于 `min` 时忽略上下限并给出警告。 */
  max?: number;
  /**
   * 步进，单位是记账金额，与 `value` / `min` / `max` 一致。
   * 例如 `scale={100}` 时传 `100`，每次增减 1 个主单位。
   * 未传时每次让展示金额增减 `1`。
   */
  step?: number;
  /**
   * 是否允许清空。为 `false` 时，失焦会回到最近一次有效值或 `min`。
   * 默认值：`true`
   */
  allowEmpty?: boolean;
  /**
   * 是否允许输入科学计数，例如 `1e2`。
   * 默认值：`true`
   */
  allowExponent?: boolean;
  /**
   * 失焦后再把记账金额交给 `onChange`。
   * 默认值：`false`
   */
  changeOnBlur?: boolean;
  /**
   * 超出 `min` / `max` 时何时夹紧。
   * 默认值：`blur`
   */
  clamp?: AmountInputClamp;
  /**
   * 非编辑状态是否按当前语言显示千分位。
   * 默认值：`false`
   */
  grouped?: boolean;
  /**
   * 输入值超出 `min` / `max` 时，在数字后面用灰色显示失焦后会落到的金额。
   * 跟随文字方向；空间不足、会压到后缀或增减按钮时隐藏。
   * 默认值：`true`
   */
  showClampHint?: boolean;
  /** 禁用。 */
  disabled?: boolean;
  /**
   * 只读。仍显示当前值。
   * 默认值：`false`
   */
  readOnly?: boolean;
  /**
   * 尺寸。未传时跟随全局，H5 由 ConfigProvider 调整控件高度。
   */
  size?: InputNumberProps['size'];
  /** 校验状态。未传且当前值超出上下限时，显示 `error`。 */
  status?: InputNumberProps['status'];
  /** 形态变体。 */
  variant?: InputNumberProps['variant'];
  /** 占位文字。 */
  placeholder?: string;
  /** 输入框 `id`，便于 `Form.Item` 关联 label。 */
  id?: string;
  /** 原生 `name`。 */
  name?: string;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className，透传给内部 `InputNumber`。 */
  classNames?: InputNumberProps['classNames'];
  /** 语义化节点 style，透传给内部 `InputNumber`。 */
  styles?: InputNumberProps['styles'];
  /**
   * 是否显示增减按钮。
   * 默认值：`false`
   */
  controls?: boolean;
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
