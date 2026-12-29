import type { TiptapEditorFeatures, TiptapToolbarItem } from './types';

/** 默认允许的工具栏。顺序即 PC 展示顺序，`divider` 为分组线。 */
export const DEFAULT_TOOLBAR: TiptapToolbarItem[] = [
  'undo',
  'redo',
  'clearFormat',
  'divider',
  'bold',
  'italic',
  'strike',
  'underline',
  'inlineCode',
  'codeBlock',
  'blockquote',
  'superscript',
  'subscript',
  'textColor',
  'highlight',
  'divider',
  'heading',
  'fontFamily',
  'fontSize',
  'lineHeight',
  'divider',
  'alignLeft',
  'alignCenter',
  'alignRight',
  'alignJustify',
  'divider',
  'bulletList',
  'orderedList',
  'taskList',
  'indentIncrease',
  'indentDecrease',
  'horizontalRule',
  'divider',
  'link',
  'image',
  'youtube',
  'divider',
  'table',
  'tableActions',
  'divider',
  'fullscreen',
];

/** H5 主栏默认挑选顺序。只保留允许列表里有的项目，其余进入「更多」。 */
export const DEFAULT_MOBILE_TOOLBAR: TiptapToolbarItem[] = [
  'bold',
  'italic',
  'underline',
  'bulletList',
  'link',
  'image',
  'more',
];

const ITEM_FEATURE: Partial<Record<TiptapToolbarItem, keyof TiptapEditorFeatures>> = {
  undo: 'history',
  redo: 'history',
  clearFormat: 'clearFormat',
  bold: 'bold',
  italic: 'italic',
  strike: 'strike',
  underline: 'underline',
  inlineCode: 'inlineCode',
  codeBlock: 'codeBlock',
  blockquote: 'blockquote',
  superscript: 'superscript',
  subscript: 'subscript',
  textColor: 'textColor',
  highlight: 'highlight',
  heading: 'heading',
  fontFamily: 'fontFamily',
  fontSize: 'fontSize',
  lineHeight: 'lineHeight',
  alignLeft: 'align',
  alignCenter: 'align',
  alignRight: 'align',
  alignJustify: 'align',
  bulletList: 'bulletList',
  orderedList: 'orderedList',
  taskList: 'taskList',
  indentIncrease: 'indent',
  indentDecrease: 'indent',
  horizontalRule: 'horizontalRule',
  link: 'link',
  image: 'image',
  youtube: 'youtube',
  table: 'table',
  tableActions: 'table',
  fullscreen: 'fullscreen',
};

function emptyFeatures(): TiptapEditorFeatures {
  return {
    history: false,
    clearFormat: false,
    heading: false,
    bold: false,
    italic: false,
    strike: false,
    underline: false,
    inlineCode: false,
    codeBlock: false,
    blockquote: false,
    superscript: false,
    subscript: false,
    textColor: false,
    highlight: false,
    fontFamily: false,
    fontSize: false,
    lineHeight: false,
    align: false,
    bulletList: false,
    orderedList: false,
    taskList: false,
    indent: false,
    horizontalRule: false,
    link: false,
    image: false,
    youtube: false,
    table: false,
    fullscreen: false,
  };
}

function capabilityItems(
  toolbar: false | TiptapToolbarItem[] | undefined,
): TiptapToolbarItem[] {
  if (toolbar == null || toolbar === false) return DEFAULT_TOOLBAR;
  return toolbar;
}

/** 按允许列表打开对应编辑能力。隐藏工具栏时仍使用默认列表。 */
export function resolveFeatures(
  toolbar?: false | TiptapToolbarItem[],
): TiptapEditorFeatures {
  const features = emptyFeatures();
  for (const item of capabilityItems(toolbar)) {
    const key = ITEM_FEATURE[item];
    if (key) features[key] = true;
  }
  return features;
}

function compactToolbar(
  items: TiptapToolbarItem[],
  options?: { dropMore?: boolean },
): TiptapToolbarItem[] {
  const compacted: TiptapToolbarItem[] = [];
  for (const item of items) {
    if (options?.dropMore && item === 'more') continue;
    if (item === 'divider') {
      if (compacted.length === 0 || compacted[compacted.length - 1] === 'divider') {
        continue;
      }
    }
    compacted.push(item);
  }
  if (compacted[compacted.length - 1] === 'divider') {
    compacted.pop();
  }
  return compacted;
}

/** 解析 PC 工具栏。保留用户排列，并清掉首尾和连续分隔线。 */
export function resolveToolbarItems(
  toolbar?: false | TiptapToolbarItem[],
): TiptapToolbarItem[] {
  if (toolbar === false) return [];
  return compactToolbar(toolbar ?? DEFAULT_TOOLBAR, { dropMore: true });
}

/** 解析 H5 主栏与「更多」。未传快捷按钮时，从允许列表里按默认顺序挑选。 */
export function resolveMobileToolbar(
  toolbar: false | TiptapToolbarItem[] | undefined,
  mobileToolbar?: TiptapToolbarItem[],
): { primary: TiptapToolbarItem[]; more: TiptapToolbarItem[] } {
  if (toolbar === false) {
    return { primary: [], more: [] };
  }
  const allowed = resolveToolbarItems(toolbar).filter((item) => item !== 'divider');
  const allowedSet = new Set<TiptapToolbarItem>(allowed);
  const primary = compactToolbar(mobileToolbar ?? DEFAULT_MOBILE_TOOLBAR).filter(
    (item) => {
      if (item === 'more' || item === 'divider') return true;
      return allowedSet.has(item);
    },
  );
  const primarySet = new Set<TiptapToolbarItem>(
    primary.filter((item) => item !== 'more' && item !== 'divider'),
  );
  const more = allowed.filter((item) => !primarySet.has(item));
  if (more.length === 0) {
    return {
      primary: primary.filter((item) => item !== 'more'),
      more: [],
    };
  }
  if (!primary.includes('more')) {
    primary.push('more');
  }
  return { primary, more };
}
