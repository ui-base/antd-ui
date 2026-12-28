import type {
  TiptapEditorFeatures,
  TiptapEditorPreset,
  TiptapToolbarItem,
} from './types.ts';

const FULL_FEATURES: Required<TiptapEditorFeatures> = {
  history: true,
  clearFormat: true,
  heading: true,
  bold: true,
  italic: true,
  strike: true,
  underline: true,
  code: true,
  blockquote: true,
  script: true,
  textColor: true,
  highlight: true,
  fontFamily: true,
  fontSize: true,
  lineHeight: true,
  align: true,
  list: true,
  taskList: true,
  indent: true,
  horizontalRule: true,
  link: true,
  image: true,
  youtube: true,
  table: true,
  fullscreen: true,
};

const SIMPLE_FEATURES: Required<TiptapEditorFeatures> = {
  ...FULL_FEATURES,
  code: false,
  script: false,
  textColor: false,
  highlight: false,
  fontFamily: false,
  fontSize: false,
  lineHeight: false,
  taskList: false,
  indent: false,
  youtube: false,
  table: false,
};

const COMMENT_FEATURES: Required<TiptapEditorFeatures> = {
  history: true,
  clearFormat: false,
  heading: false,
  bold: true,
  italic: true,
  strike: false,
  underline: false,
  code: false,
  blockquote: false,
  script: false,
  textColor: false,
  highlight: false,
  fontFamily: false,
  fontSize: false,
  lineHeight: false,
  align: false,
  list: true,
  taskList: false,
  indent: false,
  horizontalRule: false,
  link: true,
  image: true,
  youtube: false,
  table: false,
  fullscreen: false,
};

const PRESET_FEATURES: Record<TiptapEditorPreset, Required<TiptapEditorFeatures>> = {
  full: FULL_FEATURES,
  simple: SIMPLE_FEATURES,
  comment: COMMENT_FEATURES,
};

const FULL_TOOLBAR: TiptapToolbarItem[] = [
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

const SIMPLE_TOOLBAR: TiptapToolbarItem[] = [
  'undo',
  'redo',
  'clearFormat',
  'divider',
  'bold',
  'italic',
  'strike',
  'underline',
  'blockquote',
  'divider',
  'heading',
  'divider',
  'alignLeft',
  'alignCenter',
  'alignRight',
  'divider',
  'bulletList',
  'orderedList',
  'horizontalRule',
  'divider',
  'link',
  'image',
  'divider',
  'fullscreen',
];

const COMMENT_TOOLBAR: TiptapToolbarItem[] = [
  'undo',
  'redo',
  'divider',
  'bold',
  'italic',
  'divider',
  'bulletList',
  'orderedList',
  'divider',
  'link',
  'image',
];

const PRESET_TOOLBAR: Record<TiptapEditorPreset, TiptapToolbarItem[]> = {
  full: FULL_TOOLBAR,
  simple: SIMPLE_TOOLBAR,
  comment: COMMENT_TOOLBAR,
};

/** H5 主栏默认项：拇指可达的常用操作，其余进「更多」。 */
export const DEFAULT_MOBILE_TOOLBAR: TiptapToolbarItem[] = [
  'undo',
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
  inlineCode: 'code',
  codeBlock: 'code',
  blockquote: 'blockquote',
  superscript: 'script',
  subscript: 'script',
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
  bulletList: 'list',
  orderedList: 'list',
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

/** 合并预设与覆盖项，得到最终能力开关。 */
export function resolveFeatures(
  preset: TiptapEditorPreset,
  features?: TiptapEditorFeatures,
): Required<TiptapEditorFeatures> {
  return { ...PRESET_FEATURES[preset], ...features };
}

function itemEnabled(
  item: TiptapToolbarItem,
  features: Required<TiptapEditorFeatures>,
): boolean {
  if (item === 'divider' || item === 'more') return true;
  const key = ITEM_FEATURE[item];
  return key ? features[key] : true;
}

/** 去掉关闭能力对应的按钮，并清理多余分割线。 */
export function filterToolbarItems(
  items: TiptapToolbarItem[],
  features: Required<TiptapEditorFeatures>,
): TiptapToolbarItem[] {
  const filtered = items.filter((item) => itemEnabled(item, features));
  const compacted: TiptapToolbarItem[] = [];
  for (const item of filtered) {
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

/** 解析 PC 工具栏。 */
export function resolveToolbarItems(
  preset: TiptapEditorPreset,
  features: Required<TiptapEditorFeatures>,
  toolbar?: false | TiptapToolbarItem[],
): TiptapToolbarItem[] {
  if (toolbar === false) return [];
  return filterToolbarItems(toolbar ?? PRESET_TOOLBAR[preset], features);
}

/** 解析 H5 主栏与「更多」里的剩余项。 */
export function resolveMobileToolbar(
  preset: TiptapEditorPreset,
  features: Required<TiptapEditorFeatures>,
  toolbar: false | TiptapToolbarItem[] | undefined,
  mobileToolbar?: TiptapToolbarItem[],
): { primary: TiptapToolbarItem[]; more: TiptapToolbarItem[] } {
  if (toolbar === false) {
    return { primary: [], more: [] };
  }
  const all = resolveToolbarItems(preset, features, toolbar);
  const primarySource = mobileToolbar ?? DEFAULT_MOBILE_TOOLBAR;
  const primary = filterToolbarItems(primarySource, features).filter((item) => {
    if (item === 'more' || item === 'divider') return true;
    return (all as TiptapToolbarItem[]).includes(item);
  });
  const primarySet = new Set<TiptapToolbarItem>(
    primary.filter((item) => item !== 'more' && item !== 'divider'),
  );
  const more = all.filter((item) => item !== 'divider' && !primarySet.has(item));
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
