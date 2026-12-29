import type { ConfigProviderProps } from 'antd';
import type { ReactNode } from 'react';
import type { I18nLanguage } from './i18n/languages';
import type { ComponentConfig } from './style';

/** `ConfigProvider` 自身 props。同时接收 antd `ConfigProvider` 的全部参数。 */
export type OwnProps = ConfigProviderProps & {
  children?: ReactNode;
  /**
   * 是否移动端。未传时按视口宽度自动判断。
   */
  isMobile?: boolean;
  /**
   * 语言。未传时依次跟随 antd `locale`、浏览器语言。
   * 默认值：跟随上下文，最终回退 `fallbackLanguage`
   */
  language?: string;
  /**
   * 无法识别当前语言时使用的回退语言。
   * 默认值：`zh-CN`
   */
  fallbackLanguage?: string;
  /**
   * 移动端断点，单位 px。视口宽度小于该值时视为移动端。
   * 默认值：`768`
   */
  mobileBreakpoint?: number;
  /**
   * 组件局部样式配置。主题色、圆角、字号等通过 `theme` 配置。
   */
  components?: ComponentConfig;
};

/** 全局共享配置。 */
export type ConfigContextValue = {
  /** 当前是否为移动端。 */
  isMobile: boolean;
  /** 当前语言，已规范为闭集中的 BCP 47 语言码，如 `zh-CN`、`en-US`。 */
  language: I18nLanguage;
  /** 无法识别当前语言时使用的回退语言。 */
  fallbackLanguage: I18nLanguage;
  /** 组件局部样式配置。 */
  components?: ComponentConfig;
};
