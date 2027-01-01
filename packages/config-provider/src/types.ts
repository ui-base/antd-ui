import type { ConfigProviderProps } from 'antd';
import type { ReactNode } from 'react';
import type { AmountConfig } from './amount';
import type { I18nLanguage } from './i18n/languages';
import type { ComponentConfig } from './style';

/**
 * `ConfigProvider` 自身 props。同时接收 antd `ConfigProvider` 的全部参数。
 * 嵌套时，未传的配置继承外层。
 */
export type OwnProps = ConfigProviderProps & {
  children?: ReactNode;
  /**
   * 是否移动端。未传时继承外层；没有外层或本层传了 `userAgent` 时按 User-Agent 自动判断。
   * 手机和平板视为移动端。触屏反馈和 `html` 上的 class、根字号只跟随最外层。
   */
  isMobile?: boolean;
  /**
   * 用来判断移动端的 User-Agent。未传时读取当前浏览器 UA。
   * 传入后，服务端也按这段字符串判断。内层传入时会按这段 UA 重新判断，不再跟随外层 `isMobile`。
   */
  userAgent?: string;
  /**
   * 语言。未传时依次跟随本层 `locale`、外层 `ConfigProvider`、antd `locale`、浏览器语言。
   * 默认值：跟随上下文，最终回退 `fallbackLanguage`
   */
  language?: string;
  /**
   * 无法识别当前语言，或当前语言没有对应文案时使用的回退语言。未传时继承外层。
   * 默认值：`zh-CN`
   */
  fallbackLanguage?: string;
  /**
   * 是否启用触屏反馈。关闭后不再注入全局触屏样式、改写 `:hover` 或关闭水波纹，全局去掉焦点框的样式也不生效。
   * 只能在最外层设置，内层传入会被忽略。
   * 默认值：`true`
   */
  touchFeedback?: boolean;
  /**
   * 各组件的默认配置。主题色、圆角、字号等通过 `theme` 配置。嵌套时与外层合并。
   */
  components?: ComponentConfig;
  /**
   * 金额换算配置，供 `@antd-ui/amount-input` 使用。嵌套时与外层合并，内层优先。
   */
  amount?: AmountConfig;
};

/** 全局共享配置。 */
export type ConfigContextValue = {
  /** 当前是否为移动端。 */
  isMobile: boolean;
  /** 当前语言，已规范为闭集中的 BCP 47 语言码，如 `zh-CN`、`en-US`。 */
  language: I18nLanguage;
  /** 无法识别当前语言，或当前语言没有对应文案时使用的回退语言。 */
  fallbackLanguage: I18nLanguage;
  /** 各组件的默认配置。 */
  components?: ComponentConfig;
  /** 金额换算配置。 */
  amount?: AmountConfig;
};
