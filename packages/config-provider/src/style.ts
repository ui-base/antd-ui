import type { CSSProperties } from 'react';
import type { ScrollViewConfig } from './scrollview';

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

/** 各组件包的默认配置。 */
export type ComponentConfig = {
  /** `useNotice` 的默认样式覆盖。 */
  notice?: NoticeStyleConfig;
  /** `ScrollView` 的默认行为和外观。 */
  ScrollView?: ScrollViewConfig;
};

function joinClassName(outer?: string, inner?: string): string | undefined {
  return [outer, inner].filter(Boolean).join(' ') || undefined;
}

/** 合并内外两层滚动视图配置，内层优先。 */
function mergeScrollViewConfig(
  outer: ScrollViewConfig | undefined,
  inner: ScrollViewConfig | undefined,
): ScrollViewConfig | undefined {
  if (!outer && !inner) {
    return undefined;
  }
  const next: ScrollViewConfig = {};
  const showScrollbar = inner?.showScrollbar ?? outer?.showScrollbar;
  const thickness = inner?.thickness ?? outer?.thickness;
  const thumbColor = inner?.thumbColor ?? outer?.thumbColor;
  const thumbHoverColor = inner?.thumbHoverColor ?? outer?.thumbHoverColor;
  const thumbActiveColor = inner?.thumbActiveColor ?? outer?.thumbActiveColor;
  const thumbRadius = inner?.thumbRadius ?? outer?.thumbRadius;
  if (showScrollbar != null) {
    next.showScrollbar = showScrollbar;
  }
  if (thickness != null) {
    next.thickness = thickness;
  }
  if (thumbColor != null) {
    next.thumbColor = thumbColor;
  }
  if (thumbHoverColor != null) {
    next.thumbHoverColor = thumbHoverColor;
  }
  if (thumbActiveColor != null) {
    next.thumbActiveColor = thumbActiveColor;
  }
  if (thumbRadius != null) {
    next.thumbRadius = thumbRadius;
  }
  return next;
}

/** 合并内外两层组件配置，内层优先。 */
export function mergeComponentConfig(
  outer: ComponentConfig | undefined,
  inner: ComponentConfig | undefined,
): ComponentConfig | undefined {
  if (!outer || !inner) {
    return inner ?? outer;
  }
  const a = outer.notice;
  const b = inner.notice;
  const ScrollView = mergeScrollViewConfig(outer.ScrollView, inner.ScrollView);
  if (!a || !b) {
    return { ...outer, ...inner, notice: b ?? a, ScrollView };
  }
  const classNames = { ...a.classNames };
  for (const name of Object.keys(b.classNames ?? {}) as NoticeSemanticName[]) {
    classNames[name] = joinClassName(a.classNames?.[name], b.classNames?.[name]);
  }
  const styles = { ...a.styles };
  for (const name of Object.keys(b.styles ?? {}) as NoticeSemanticName[]) {
    styles[name] = { ...a.styles?.[name], ...b.styles?.[name] };
  }
  return {
    ...outer,
    ...inner,
    notice: { className: joinClassName(a.className, b.className), classNames, styles },
    ScrollView,
  };
}
