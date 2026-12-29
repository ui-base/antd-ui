import { describe, expect, test } from 'vitest';
import { mergeHostTheme, MOTION_DEFAULTS } from '../src/merge-theme';

describe('mergeHostTheme', () => {
  test('未配置时写入加快后的动画时长', () => {
    expect(mergeHostTheme({ isMobile: false })).toEqual({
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
      token: {
        fontSize: 16,
        controlHeight: 40,
        motionDurationMid: '0.12s',
        motionDurationFast: '0.05s',
        motionDurationSlow: '0.15s',
      },
    });
  });
});
