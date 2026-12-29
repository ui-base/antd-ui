import type { InputNumberProps } from 'antd';
import type { CSSProperties, FocusEventHandler, ReactNode } from 'react';
import type { AmountDisplayOptions, AmountTextValue } from './format-amount';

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

/** `AmountText` 可覆盖样式的语义化节点。`fraction` 包含小数点。 */
export type AmountTextSemanticName =
  'root' | 'prefix' | 'sign' | 'symbol' | 'integer' | 'fraction' | 'suffix';

/** 正负金额的颜色。未传的一项使用 antd 的成功色或错误色。 */
export type AmountTextColors = {
  /** 正数颜色。 */
  positive?: string;
  /** 负数颜色。 */
  negative?: string;
};

/** `AmountText` 自身 props。`value`、`scale`、`rate`、`precision`、`currency` 与 `AmountInput` 一致。 */
export type AmountTextProps = AmountDisplayOptions & {
  /**
   * 记账金额，也可以是 `"1234"` 这样的十进制数字字符串。
   * 为空时显示 `fallback`；无法识别时同样显示 `fallback` 并给出警告。
   */
  value?: AmountTextValue;
  /** 自定义货币符号，优先于 `currency` 解析出的符号。传 `false` 时不显示符号。 */
  symbol?: ReactNode;
  /** 金额前面的内容。 */
  prefix?: ReactNode;
  /** 金额后面的内容。 */
  suffix?: ReactNode;
  /**
   * 按正负着色。为 `true` 时正数用成功色、负数用错误色；也可传入自定义颜色。`0` 不着色；`signDisplay` 为 `never` 时也不着色。
   * 默认值：`false`
   */
  colored?: boolean | AmountTextColors;
  /**
   * 金额超出容器宽度时缩小字号。容器需要有确定的宽度。
   * 为 `true` 时最小缩到一半；传 `0` 到 `1` 之间的数字可指定最小比例。
   * 在浏览器中测量，SSR 输出时保持原字号。
   * 默认值：`false`
   */
  autoShrink?: boolean | number;
  /**
   * 没有可展示的金额时显示的内容。
   * 默认值：`-`
   */
  fallback?: ReactNode;
  /** 根节点 `id`。 */
  id?: string;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<AmountTextSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<AmountTextSemanticName, CSSProperties>>;
};
