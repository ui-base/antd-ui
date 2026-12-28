import { describe, expect, test } from 'vitest';
import {
  resolveFeatures,
  resolveMobileToolbar,
  resolveToolbarItems,
} from '../src/features.ts';

describe('tiptap features', () => {
  test('full 预设打开全部能力', () => {
    const features = resolveFeatures('full');
    expect(features.table).toBe(true);
    expect(features.youtube).toBe(true);
    expect(features.fontFamily).toBe(true);
  });

  test('simple 预设关闭表格与字体', () => {
    const features = resolveFeatures('simple');
    expect(features.table).toBe(false);
    expect(features.youtube).toBe(false);
    expect(features.bold).toBe(true);
    expect(features.image).toBe(true);
  });

  test('features 可覆盖预设', () => {
    const features = resolveFeatures('comment', { image: false, strike: true });
    expect(features.image).toBe(false);
    expect(features.strike).toBe(true);
    expect(features.bold).toBe(true);
  });

  test('关闭能力后工具栏去掉对应按钮和多余分割线', () => {
    const features = resolveFeatures('full', { table: false, youtube: false });
    const items = resolveToolbarItems('full', features);
    expect(items).not.toContain('table');
    expect(items).not.toContain('youtube');
    expect(items[0]).not.toBe('divider');
    expect(items.at(-1)).not.toBe('divider');
  });

  test('H5 主栏保留常用项，其余进入更多', () => {
    const features = resolveFeatures('full');
    const { primary, more } = resolveMobileToolbar('full', features, undefined);
    expect(primary).toContain('bold');
    expect(primary).toContain('more');
    expect(more).toContain('table');
    expect(more).not.toContain('bold');
  });

  test('toolbar 为 false 时不渲染工具栏', () => {
    const features = resolveFeatures('full');
    expect(resolveToolbarItems('full', features, false)).toEqual([]);
    expect(resolveMobileToolbar('full', features, false)).toEqual({
      primary: [],
      more: [],
    });
  });
});
