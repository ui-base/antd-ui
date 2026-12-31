import type { ButtonProps, ModalProps } from 'antd';
import type { CSSProperties, ReactNode } from 'react';

/** 弹窗与抽屉共用的语义化节点。 */
export type AdaptiveModalSemanticName =
  'root' | 'header' | 'title' | 'body' | 'footer' | 'wrapper' | 'mask' | 'close';

/** `AdaptiveModal` 自身 props。PC 渲染 Modal，H5 渲染底部 Drawer。 */
export type OwnProps = {
  /**
   * 是否打开。
   * 默认值：`false`
   */
  open?: boolean;
  /** 标题。 */
  title?: ReactNode;
  /** 内容。 */
  children?: ReactNode;
  /** 点击关闭、取消或蒙层时触发。 */
  onCancel?: () => void;
  /** 点击确定。返回 Promise 时按钮进入 loading。 */
  onOk?: () => void | Promise<void>;
  /** 确定按钮文字。未传时跟随 antd locale，再回退 `确定`。 */
  okText?: ReactNode;
  /** 取消按钮文字。仅 PC 默认底栏使用；未传时跟随 antd locale。 */
  cancelText?: ReactNode;
  /** 确定按钮 loading。 */
  confirmLoading?: boolean;
  /** 确定按钮额外属性。 */
  okButtonProps?: ButtonProps;
  /** 取消按钮额外属性。仅 PC 默认底栏使用。 */
  cancelButtonProps?: ButtonProps;
  /**
   * 自定义底栏。传入 `null` 时不渲染底栏。
   * 未传且存在 `onOk` 时：PC 使用 Modal 默认底栏，H5 使用铺满宽度的确定按钮。
   * 未传且没有 `onOk` 时不渲染底栏。
   */
  footer?: ReactNode;
  /**
   * Modal 宽度，仅 PC 生效。
   * 默认值：`400`
   */
  width?: number | string;
  /**
   * 关闭后销毁内容。
   * 默认值：`true`
   */
  destroyOnHidden?: boolean;
  /**
   * 蒙层。传 `false` 隐藏蒙层；点空白处是否关闭写 `mask.closable`。
   * 未传时跟随 antd 默认。
   */
  mask?: ModalProps['mask'];
  /**
   * Modal 是否垂直居中，仅 PC 生效。
   * 默认值：`false`
   */
  centered?: boolean;
  /** 根节点额外 class。 */
  className?: string;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<AdaptiveModalSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<AdaptiveModalSemanticName, CSSProperties>>;
  /**
   * H5 抽屉最大高度。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 默认值：`85dvh`
   */
  maxHeight?: string;
};
