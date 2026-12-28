import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import type { CSSProperties } from 'react';

function mergeClassName(...values: Array<string | undefined>): string | undefined {
  const className = values.filter(Boolean).join(' ');
  return className || undefined;
}

function mergeStyle(
  ...values: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = values.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}

/** 合并全局、Hook 与单次调用的样式覆盖，后者优先。 */
export function mergeNoticeStyleConfig(
  ...configs: Array<NoticeStyleConfig | undefined>
): NoticeStyleConfig {
  const classNames: NonNullable<NoticeStyleConfig['classNames']> = {};
  const styles: NonNullable<NoticeStyleConfig['styles']> = {};
  let className: string | undefined;

  for (const config of configs) {
    if (!config) {
      continue;
    }
    className = mergeClassName(className, config.className);
    if (config.classNames) {
      for (const [key, value] of Object.entries(config.classNames)) {
        const name = key as keyof typeof classNames;
        classNames[name] = mergeClassName(classNames[name], value);
      }
    }
    if (config.styles) {
      for (const [key, value] of Object.entries(config.styles)) {
        const name = key as keyof typeof styles;
        styles[name] = mergeStyle(styles[name], value);
      }
    }
  }

  return { className, classNames, styles };
}
