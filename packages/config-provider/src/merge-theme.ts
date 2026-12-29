import type { ThemeConfig } from 'antd';

type Token = NonNullable<ThemeConfig['token']>;

/** 未配置动画时长时使用的加快默认值。antd 默认是 `0.1s / 0.2s / 0.3s`。 */
export const MOTION_DEFAULTS = {
  motionDurationFast: '0.05s',
  motionDurationMid: '0.1s',
  motionDurationSlow: '0.15s',
} as const;

const MOTION_DURATION_KEYS = [
  'motionDurationFast',
  'motionDurationMid',
  'motionDurationSlow',
] as const;

/** antd 默认种子字号。 */
export const DEFAULT_FONT_SIZE = 14;

const MOBILE_SIZE_TOKEN = {
  fontSize: 16,
  controlHeight: 40,
} as const;

function readFontSize(theme?: ThemeConfig): number | undefined {
  const value = theme?.token?.fontSize;
  return typeof value === 'number' ? value : undefined;
}

/**
 * 当前宿主实际使用的正文字号。
 * H5 与 `mergeHostTheme` 一样固定为 `16`；PC 跟随用户或外层主题，否则用 antd 默认 `14`。
 */
export function resolveHostFontSize(options: {
  isMobile: boolean;
  theme?: ThemeConfig;
  parentTheme?: ThemeConfig;
}): number {
  if (options.isMobile) {
    return MOBILE_SIZE_TOKEN.fontSize;
  }

  return (
    readFontSize(options.theme) ?? readFontSize(options.parentTheme) ?? DEFAULT_FONT_SIZE
  );
}

function hasToken(token: ThemeConfig['token'], key: keyof Token): boolean {
  return token != null && token[key] !== undefined;
}

function motionScaleConfigured(theme?: ThemeConfig, parentTheme?: ThemeConfig): boolean {
  return (
    hasToken(theme?.token, 'motionUnit') ||
    hasToken(theme?.token, 'motionBase') ||
    hasToken(parentTheme?.token, 'motionUnit') ||
    hasToken(parentTheme?.token, 'motionBase')
  );
}

function isMotionDisabled(theme?: ThemeConfig, parentTheme?: ThemeConfig): boolean {
  if (theme?.token?.motion === false) {
    return true;
  }
  if (theme?.token?.motion === true) {
    return false;
  }
  return parentTheme?.token?.motion === false;
}

/**
 * 合并用户主题与库内默认值。
 * 动画时长只在用户和外层都没配时写入；H5 仍覆盖字号与控件高度。
 */
export function mergeHostTheme(options: {
  isMobile: boolean;
  theme?: ThemeConfig;
  parentTheme?: ThemeConfig;
}): ThemeConfig | undefined {
  const { isMobile, theme, parentTheme } = options;
  const token: Token = {
    ...theme?.token,
  };

  if (
    !isMotionDisabled(theme, parentTheme) &&
    !motionScaleConfigured(theme, parentTheme)
  ) {
    for (const key of MOTION_DURATION_KEYS) {
      if (!hasToken(theme?.token, key) && !hasToken(parentTheme?.token, key)) {
        token[key] = MOTION_DEFAULTS[key];
      }
    }
  }

  if (isMobile) {
    token.fontSize = MOBILE_SIZE_TOKEN.fontSize;
    token.controlHeight = MOBILE_SIZE_TOKEN.controlHeight;
  }

  const hasMergedToken = Object.keys(token).length > 0;
  if (!theme && !hasMergedToken) {
    return undefined;
  }

  return {
    ...theme,
    ...(hasMergedToken ? { token } : {}),
  };
}
