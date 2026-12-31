import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import type { ModalProps } from 'antd';
import type { ReactNode } from 'react';

/** 反馈类型。 */
export type NoticeType = 'info' | 'success' | 'warning' | 'error';

/** 对话框按钮文案。 */
export type NoticeTexts = {
  /** 确认按钮文字。 */
  ok?: string;
  /** 取消按钮文字。 */
  cancel?: string;
  /** alert 确认按钮文字。 */
  iSee?: string;
};

/** `useNotice` 可选配置。 */
export type UseNoticeOptions = NoticeStyleConfig & {
  /**
   * 语言。未传时跟随 `@antd-ui/config-provider` 的全局 `language`。
   * 支持与 antd 对齐的 BCP 47 闭集及常见别名，如 `zh-CN`、`zh_CN`、`ZH_CN`、`ja`。
   * 默认值：跟随全局配置
   */
  locale?: string;
  /** 覆盖内置按钮文字。未传的字段仍使用内置 i18n。 */
  texts?: NoticeTexts;
};

type DialogBaseOptions = NoticeStyleConfig & {
  title?: ReactNode;
  content?: ReactNode;
  /** 确认按钮文字。未传时使用内置 i18n 或 `useNotice` 的 `texts`。 */
  okText?: ReactNode;
  onOk?: () => void | Promise<void>;
  type?: NoticeType;
  /**
   * 蒙层。传 `false` 隐藏蒙层；点空白处是否关闭写 `mask.closable`。
   * 默认值：点空白处关闭
   */
  mask?: ModalProps['mask'];
};

/** `alert` 参数。也可直接传入内容节点。 */
export type AlertOptions = DialogBaseOptions;

/** `confirm` 参数。也可直接传入内容节点。 */
export type ConfirmOptions = DialogBaseOptions & {
  /** 取消按钮文字。未传时使用内置 i18n 或 `useNotice` 的 `texts`。 */
  cancelText?: ReactNode;
  onCancel?: () => void | Promise<void>;
  /**
   * 确认按钮使用危险样式。PC 为红色按钮，H5 为红色确认文字。
   * 默认值：`false`
   */
  danger?: boolean;
};

/** `toast` 参数。也可直接传入内容节点。 */
export type ToastOptions = NoticeStyleConfig & {
  content: ReactNode;
  type?: NoticeType;
  /**
   * 持续时间，单位毫秒。
   * 默认值：`1500`
   */
  duration?: number;
};

/** `notification` 参数。也可直接传入标题节点。 */
export type NotificationOptions = NoticeStyleConfig & {
  title?: ReactNode;
  content?: ReactNode;
  type?: NoticeType;
  /**
   * 持续时间，单位毫秒。
   * 默认值：`3000`
   */
  duration?: number;
};

/** `useNotice` 返回的命令式方法。 */
export type UseNoticeResult = {
  alert: (content: ReactNode | AlertOptions) => Promise<void>;
  confirm: (content: ReactNode | ConfirmOptions) => Promise<boolean>;
  toast: (content: ReactNode | ToastOptions) => void;
  notification: (content: ReactNode | NotificationOptions) => void;
  isMobile: boolean;
};

/** 内置语言包中的完整按钮文案。 */
export type ResolvedNoticeTexts = {
  ok: string;
  cancel: string;
  iSee: string;
};

export type { NoticeStyleConfig };
