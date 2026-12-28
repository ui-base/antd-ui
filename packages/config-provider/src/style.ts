import type { CSSProperties } from 'react';

/**
 * 反馈组件可覆盖的语义化节点。
 * `root` / `container` / `header` / `body` / `footer` / `icon` / `description` 与 antd 对齐；
 * `modal` / `content` / `actions` / `toast` / `toastIcon` / `toastContent` / `notification` 为兼容别名。
 */
export type NoticeSemanticName =
  | 'root'
  | 'container'
  | 'header'
  | 'title'
  | 'body'
  | 'footer'
  | 'content'
  | 'description'
  | 'icon'
  | 'actions'
  | 'okButton'
  | 'cancelButton'
  | 'modal'
  | 'toast'
  | 'toastIcon'
  | 'toastContent'
  | 'notification';

/** 语义化 className 配置。 */
export type SemanticClassNames<Name extends string> = Partial<Record<Name, string>>;

/** 语义化 style 配置。 */
export type SemanticStyles<Name extends string> = Partial<Record<Name, CSSProperties>>;

/** 反馈组件的样式覆盖。优先通过 antd token 改主题，再用这些字段做局部调整。 */
export type NoticeStyleConfig = {
  /** 根节点 className。 */
  className?: string;
  /** 语义化节点 className。 */
  classNames?: SemanticClassNames<NoticeSemanticName>;
  /** 语义化节点 style。 */
  styles?: SemanticStyles<NoticeSemanticName>;
};

/** 各组件包的局部样式配置。 */
export type ComponentConfig = {
  /** `useNotice` 的默认样式覆盖。 */
  notice?: NoticeStyleConfig;
};
