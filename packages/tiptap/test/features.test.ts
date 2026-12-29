import { describe, expect, test } from 'vitest';
import {
  resolveFeatures,
  resolveMobileToolbar,
  resolveToolbarItems,
} from '../src/features';
import type { TiptapToolbarItem } from '../src/types';

const SHORT_TOOLBAR: TiptapToolbarItem[] = [
  'bold',
  'italic',
  'divider',
  'bulletList',
  'orderedList',
  'link',
  'image',
];

describe('tiptap toolbar', () => {
  test('默认列表打开全部能力', () => {
    const features = resolveFeatures();
    expect(features.table).toBe(true);
    expect(features.youtube).toBe(true);
    expect(features.fontFamily).toBe(true);
    expect(features.orderedList).toBe(true);
  });

  test('允许列表决定能力和顺序，并清理分隔线', () => {
    const features = resolveFeatures(SHORT_TOOLBAR);
    expect(features.bold).toBe(true);
    expect(features.orderedList).toBe(true);
    expect(features.bulletList).toBe(true);
    expect(features.table).toBe(false);
    expect(features.underline).toBe(false);
    expect(
      resolveToolbarItems(['divider', 'bold', 'divider', 'divider', 'italic', 'divider']),
    ).toEqual(['bold', 'divider', 'italic']);
  });

  test('H5 未传快捷按钮时从允许列表里挑', () => {
    const { primary, more } = resolveMobileToolbar(undefined, undefined);
    expect(primary).toEqual([
      'bold',
      'italic',
      'underline',
      'bulletList',
      'link',
      'image',
      'more',
    ]);
    expect(more).toContain('undo');
    expect(more).toContain('orderedList');
    expect(more).toContain('table');
    expect(more).not.toContain('bold');

    const short = resolveMobileToolbar(SHORT_TOOLBAR);
    expect(short.primary).toEqual([
      'bold',
      'italic',
      'bulletList',
      'link',
      'image',
      'more',
    ]);
    expect(short.more).toEqual(['orderedList']);
  });

  test('H5 快捷按钮可自定义，超出允许列表的项目会被丢掉', () => {
    const { primary, more } = resolveMobileToolbar(SHORT_TOOLBAR, [
      'orderedList',
      'heading',
      'bold',
      'image',
    ]);
    expect(primary).toEqual(['orderedList', 'bold', 'image', 'more']);
    expect(more).toEqual(['italic', 'bulletList', 'link']);
  });

  test('允许项都在主栏时不展示更多', () => {
    const { primary, more } = resolveMobileToolbar([
      'bold',
      'italic',
      'bulletList',
      'link',
      'image',
    ]);
    expect(primary).toEqual(['bold', 'italic', 'bulletList', 'link', 'image']);
    expect(more).toEqual([]);
  });

  test('toolbar 为 false 时不渲染工具栏，能力仍按默认列表开启', () => {
    expect(resolveToolbarItems(false)).toEqual([]);
    expect(resolveMobileToolbar(false)).toEqual({ primary: [], more: [] });
    expect(resolveFeatures(false).bold).toBe(true);
    expect(resolveFeatures(false).table).toBe(true);
  });
});
