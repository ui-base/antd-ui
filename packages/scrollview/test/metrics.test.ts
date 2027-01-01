import { describe, expect, test } from 'vitest';
import {
  dragProgress,
  getHorizontalProgress,
  measureAxis,
  measureThumbs,
  toCssSize,
  trackClickProgress,
} from '../src/metrics';

describe('metrics', () => {
  test('数字尺寸会写成像素', () => {
    expect(toCssSize(240)).toBe('240px');
    expect(toCssSize('50%')).toBe('50%');
    expect(toCssSize(undefined)).toBeUndefined();
  });

  test('未溢出时不显示滑块', () => {
    expect(measureAxis(100, 120, 0, 20)).toEqual({
      overflow: false,
      size: 0,
      offset: 0,
    });
  });

  test('按可视比例计算滑块，并保证最短长度', () => {
    const thumb = measureAxis(400, 100, 0.5, 20);
    expect(thumb.overflow).toBe(true);
    expect(thumb.size).toBe(25);
    expect(thumb.offset).toBe(37.5);

    const short = measureAxis(2000, 100, 1, 20);
    expect(short.size).toBe(20);
    expect(short.offset).toBe(80);
  });

  test('横向 RTL 进度兼容负值和正值 scrollLeft', () => {
    expect(getHorizontalProgress(50, 100, false)).toBe(0.5);
    expect(getHorizontalProgress(-50, 100, true)).toBe(0.5);
    expect(getHorizontalProgress(50, 100, true)).toBe(0.5);
  });

  test('按实际轨道长度计算滑块，滚到底时贴住轨道末端', () => {
    const thumbs = measureThumbs(
      {
        scrollTop: 300,
        scrollLeft: 0,
        scrollHeight: 400,
        scrollWidth: 100,
        clientHeight: 100,
        clientWidth: 100,
        rtl: false,
      },
      20,
      96,
      96,
    );
    expect(thumbs.vertical.overflow).toBe(true);
    expect(thumbs.horizontal.overflow).toBe(false);
    expect(thumbs.vertical.offset + thumbs.vertical.size).toBe(96);
  });

  test('内容未超出时两条轴都不显示', () => {
    const thumbs = measureThumbs(
      {
        scrollTop: 0,
        scrollLeft: 0,
        scrollHeight: 80,
        scrollWidth: 80,
        clientHeight: 100,
        clientWidth: 100,
        rtl: false,
      },
      20,
      96,
      96,
    );
    expect(thumbs.vertical.overflow).toBe(false);
    expect(thumbs.horizontal.overflow).toBe(false);
  });

  test('拖动和点击轨道会换成滚动进度', () => {
    expect(dragProgress(0, 40, 100, 20)).toBe(0.5);
    expect(trackClickProgress(50, 100, 20)).toBe(0.5);
  });
});
