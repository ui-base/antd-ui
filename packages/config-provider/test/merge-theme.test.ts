import { describe, expect, test } from 'vitest';
import {
  DEFAULT_FONT_SIZE,
  mergeHostTheme,
  MOTION_DEFAULTS,
  resolveHostFontSize,
} from '../src/merge-theme';

describe('mergeHostTheme', () => {
  test('未配置时写入加快后的动画时长', () => {
    expect(mergeHostTheme({ isMobile: false })).toEqual({
      components: { Button: { iconGap: 4 } },
      token: MOTION_DEFAULTS,
    });
  });

  test('用户配置的时长优先，缺的档位补默认值', () => {
    expect(
      mergeHostTheme({
        isMobile: false,
        theme: { token: { motionDurationSlow: '0.28s', colorInfo: '#123456' } },
      }),
    ).toEqual({
      components: { Button: { iconGap: 4 } },
      token: {
        motionDurationSlow: '0.28s',
        colorInfo: '#123456',
        motionDurationFast: '0.05s',
        motionDurationMid: '0.1s',
      },
    });
  });

  test('配置了 motionUnit 时沿用用户动画节奏', () => {
    expect(
      mergeHostTheme({
        isMobile: false,
        theme: { token: { motionUnit: 0.1 } },
      }),
    ).toEqual({
      components: { Button: { iconGap: 4 } },
      token: { motionUnit: 0.1 },
    });
  });

  test('关闭 motion 时不写入时长', () => {
    expect(
      mergeHostTheme({
        isMobile: false,
        theme: { token: { motion: false } },
      }),
    ).toEqual({
      components: { Button: { iconGap: 4 } },
      token: { motion: false },
    });
  });

  test('H5 仍覆盖字号与控件高度', () => {
    expect(
      mergeHostTheme({
        isMobile: true,
        theme: { token: { fontSize: 18, motionDurationMid: '0.12s' } },
      }),
    ).toEqual({
      components: { Button: { iconGap: 4 } },
      token: {
        fontSize: 16,
        controlHeight: 40,
        motionDurationMid: '0.12s',
        motionDurationFast: '0.05s',
        motionDurationSlow: '0.15s',
      },
    });
  });

  test('按钮图标间距默认 4，保留其他按钮配置', () => {
    expect(
      mergeHostTheme({
        isMobile: false,
        theme: { components: { Button: { fontWeight: 500 } } },
      })?.components,
    ).toEqual({ Button: { fontWeight: 500, iconGap: 4 } });
  });

  test('用户或外层配置的按钮图标间距优先', () => {
    const custom = { components: { Button: { iconGap: 8 } } };
    expect(mergeHostTheme({ isMobile: false, theme: custom })?.components).toEqual(
      custom.components,
    );
    expect(
      mergeHostTheme({ isMobile: false, parentTheme: custom })?.components,
    ).toBeUndefined();
  });
});

describe('resolveHostFontSize', () => {
  test('PC 默认 14，H5 固定 16', () => {
    expect(resolveHostFontSize({ isMobile: false })).toBe(DEFAULT_FONT_SIZE);
    expect(resolveHostFontSize({ isMobile: true })).toBe(16);
    expect(
      resolveHostFontSize({
        isMobile: true,
        theme: { token: { fontSize: 18 } },
      }),
    ).toBe(16);
  });

  test('PC 跟随用户或外层主题字号', () => {
    expect(
      resolveHostFontSize({
        isMobile: false,
        theme: { token: { fontSize: 15 } },
      }),
    ).toBe(15);
    expect(
      resolveHostFontSize({
        isMobile: false,
        parentTheme: { token: { fontSize: 18 } },
      }),
    ).toBe(18);
    expect(
      resolveHostFontSize({
        isMobile: false,
        theme: { token: { fontSize: 15 } },
        parentTheme: { token: { fontSize: 18 } },
      }),
    ).toBe(15);
  });
});
