import type { Editor } from '@tiptap/react';
import {
  canDecreaseEditorIndent,
  canIncreaseEditorIndent,
} from '../extensions/indent-extension.ts';
import { PRESET_HIGHLIGHTS } from '../constants.ts';

function safeCan(run: () => boolean): boolean {
  try {
    return run();
  } catch {
    return false;
  }
}

function hasNode(editor: Editor, name: string): boolean {
  if (!editor.schema) return false;
  return Boolean(editor.schema.nodes[name] ?? editor.schema.marks[name]);
}

const EMPTY_TOOLBAR_SNAPSHOT = {
  isEditable: false,
  bold: false,
  italic: false,
  strike: false,
  code: false,
  underline: false,
  headingLevel: null as number | null,
  canClearFormat: false,
  canSetHeading: false,
  canToggleBold: false,
  canToggleItalic: false,
  canToggleStrike: false,
  canToggleUnderline: false,
  canToggleInlineCode: false,
  canToggleSuperscript: false,
  canToggleSubscript: false,
  bulletList: false,
  orderedList: false,
  taskList: false,
  blockquote: false,
  canToggleBulletList: false,
  canToggleOrderedList: false,
  canToggleTaskList: false,
  canToggleBlockquote: false,
  link: false,
  codeBlock: false,
  subscript: false,
  superscript: false,
  image: false,
  youtube: false,
  canAlignLeft: false,
  canAlignCenter: false,
  canAlignRight: false,
  canAlignJustify: false,
  alignLeft: false,
  alignCenter: false,
  alignRight: false,
  alignJustify: false,
  highlight: false,
  highlightColor: '',
  canSetTextColor: false,
  canUnsetTextColor: false,
  canSetHighlight: false,
  canUnsetHighlight: false,
  fontSize: '',
  fontFamily: '',
  lineHeight: '',
  textColor: '',
  canSetFontFamily: false,
  canUnsetFontFamily: false,
  canSetFontSize: false,
  canUnsetFontSize: false,
  canSetLineHeight: false,
  canUnsetLineHeight: false,
  canToggleCodeBlock: false,
  canSetHorizontalRule: false,
  canEditLink: false,
  canInsertImage: false,
  canInsertYoutube: false,
  canInsertTable: false,
  canUndo: false,
  canRedo: false,
  canIndentIncrease: false,
  canIndentDecrease: false,
  inTable: false,
  canMergeCells: false,
  canSplitCell: false,
  canDeleteTable: false,
  canDeleteRow: false,
  canDeleteColumn: false,
  canAddRowBefore: false,
  canAddRowAfter: false,
  canAddColumnBefore: false,
  canAddColumnAfter: false,
  canToggleHeaderRow: false,
  canToggleHeaderColumn: false,
  canSetCellAlign: false,
};

/** 读取当前选区对应的工具栏状态。关闭的扩展不会查询对应命令。 */
export function readToolbarSnapshot(editor: Editor) {
  if (editor.isDestroyed || !editor.schema) {
    return EMPTY_TOOLBAR_SNAPSHOT;
  }
  const textStyle = hasNode(editor, 'textStyle') ? editor.getAttributes('textStyle') : {};
  const mediaType = editor.isActive('image')
    ? 'image'
    : editor.isActive('youtube')
      ? 'youtube'
      : null;
  const mediaAlign = mediaType
    ? (editor.getAttributes(mediaType)['textAlign'] as string | undefined)
    : undefined;

  return {
    isEditable: editor.isEditable,
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    underline: editor.isActive('underline'),
    headingLevel:
      ([1, 2, 3, 4, 5, 6] as const).find((level) =>
        editor.isActive('heading', { level }),
      ) ?? null,
    canClearFormat: safeCan(
      () => editor.can().unsetAllMarks() && editor.can().clearNodes(),
    ),
    canSetHeading:
      hasNode(editor, 'heading') &&
      safeCan(
        () =>
          editor.can().setParagraph() ||
          ([1, 2, 3, 4, 5, 6] as const).some((level) =>
            editor.can().setHeading({ level }),
          ),
      ),
    canToggleBold: safeCan(() => editor.can().toggleBold()),
    canToggleItalic: safeCan(() => editor.can().toggleItalic()),
    canToggleStrike: safeCan(() => editor.can().toggleStrike()),
    canToggleUnderline: safeCan(() => editor.can().toggleUnderline()),
    canToggleInlineCode: safeCan(() => editor.can().toggleCode()),
    canToggleSuperscript: safeCan(() => editor.can().toggleSuperscript()),
    canToggleSubscript: safeCan(() => editor.can().toggleSubscript()),
    bulletList: editor.isActive('bulletList'),
    orderedList: editor.isActive('orderedList'),
    taskList: editor.isActive('taskList'),
    blockquote: editor.isActive('blockquote'),
    canToggleBulletList: safeCan(() => editor.can().toggleBulletList()),
    canToggleOrderedList: safeCan(() => editor.can().toggleOrderedList()),
    canToggleTaskList: safeCan(() => editor.can().toggleTaskList()),
    canToggleBlockquote: safeCan(() => editor.can().toggleBlockquote()),
    link:
      editor.isActive('link') ||
      (editor.isActive('image') && !!editor.getAttributes('image')['href']),
    codeBlock: editor.isActive('codeBlock'),
    subscript: editor.isActive('subscript'),
    superscript: editor.isActive('superscript'),
    image: editor.isActive('image'),
    youtube: editor.isActive('youtube'),
    canAlignLeft:
      safeCan(() => editor.can().setTextAlign('left')) ||
      editor.isActive('image') ||
      editor.isActive('youtube'),
    canAlignCenter:
      safeCan(() => editor.can().setTextAlign('center')) ||
      editor.isActive('image') ||
      editor.isActive('youtube'),
    canAlignRight:
      safeCan(() => editor.can().setTextAlign('right')) ||
      editor.isActive('image') ||
      editor.isActive('youtube'),
    canAlignJustify: safeCan(() => editor.can().setTextAlign('justify')),
    alignLeft:
      editor.isActive({ textAlign: 'left' }) || (mediaType != null && !mediaAlign),
    alignCenter: editor.isActive({ textAlign: 'center' }) || mediaAlign === 'center',
    alignRight: editor.isActive({ textAlign: 'right' }) || mediaAlign === 'right',
    alignJustify: editor.isActive({ textAlign: 'justify' }),
    highlight: editor.isActive('highlight'),
    highlightColor:
      (editor.getAttributes('highlight')['color'] as string | undefined) ?? '',
    canSetTextColor: safeCan(() => editor.can().setColor('#000000')),
    canUnsetTextColor: safeCan(() => editor.can().unsetColor()),
    canSetHighlight: safeCan(() =>
      editor.can().setHighlight({ color: PRESET_HIGHLIGHTS[0] }),
    ),
    canUnsetHighlight: safeCan(() => editor.can().unsetHighlight()),
    fontSize: (textStyle['fontSize'] as string | undefined) ?? '',
    fontFamily: (textStyle['fontFamily'] as string | undefined) ?? '',
    lineHeight: (textStyle['lineHeight'] as string | undefined) ?? '',
    textColor: (textStyle['color'] as string | undefined) ?? '',
    canSetFontFamily: safeCan(() =>
      editor.can().setFontFamily('Arial, Helvetica, sans-serif'),
    ),
    canUnsetFontFamily: safeCan(() => editor.can().unsetFontFamily()),
    canSetFontSize: safeCan(() => editor.can().setFontSize('16px')),
    canUnsetFontSize: safeCan(() => editor.can().unsetFontSize()),
    canSetLineHeight: safeCan(() => editor.can().setLineHeight('1.5')),
    canUnsetLineHeight: safeCan(() => editor.can().unsetLineHeight()),
    canToggleCodeBlock: safeCan(() => editor.can().toggleCodeBlock()),
    canSetHorizontalRule: safeCan(() => editor.can().setHorizontalRule()),
    canEditLink:
      safeCan(() => editor.can().setLink({ href: 'https://example.com' })) ||
      editor.isActive('image'),
    canInsertImage: safeCan(() =>
      editor.can().setImage({ src: 'https://example.com/image.png' }),
    ),
    canInsertYoutube: safeCan(() =>
      editor
        .can()
        .setYoutubeVideo({ src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }),
    ),
    canInsertTable: safeCan(() =>
      editor.can().insertTable({ rows: 2, cols: 2, withHeaderRow: true }),
    ),
    canUndo: safeCan(() => editor.can().undo()),
    canRedo: safeCan(() => editor.can().redo()),
    canIndentIncrease: safeCan(() => canIncreaseEditorIndent(editor)),
    canIndentDecrease: safeCan(() => canDecreaseEditorIndent(editor)),
    inTable:
      editor.isActive('table') ||
      editor.isActive('tableCell') ||
      editor.isActive('tableHeader'),
    canMergeCells: safeCan(() => editor.can().mergeCells()),
    canSplitCell: safeCan(() => editor.can().splitCell()),
    canDeleteTable: safeCan(() => editor.can().deleteTable()),
    canDeleteRow: safeCan(() => editor.can().deleteRow()),
    canDeleteColumn: safeCan(() => editor.can().deleteColumn()),
    canAddRowBefore: safeCan(() => editor.can().addRowBefore()),
    canAddRowAfter: safeCan(() => editor.can().addRowAfter()),
    canAddColumnBefore: safeCan(() => editor.can().addColumnBefore()),
    canAddColumnAfter: safeCan(() => editor.can().addColumnAfter()),
    canToggleHeaderRow: safeCan(() => editor.can().toggleHeaderRow()),
    canToggleHeaderColumn: safeCan(() => editor.can().toggleHeaderColumn()),
    canSetCellAlign: safeCan(() => editor.can().setCellAttribute('align', 'left')),
  };
}

export type TiptapToolbarSnapshot = ReturnType<typeof readToolbarSnapshot>;

/** 设置段落或媒体对齐。 */
export function setContentAlign(
  editor: Editor,
  align: 'left' | 'center' | 'right' | 'justify',
): void {
  const chain = editor.chain().focus();
  const mediaType = editor.isActive('image')
    ? 'image'
    : editor.isActive('youtube')
      ? 'youtube'
      : null;

  if (mediaType) {
    const textAlign = editor.getAttributes(mediaType)['textAlign'] as string | undefined;
    const isActive = align === 'left' ? !textAlign : textAlign === align;
    if (isActive || align === 'left' || align === 'justify') {
      chain.resetAttributes(mediaType, 'textAlign').run();
      return;
    }
    chain.updateAttributes(mediaType, { textAlign: align }).run();
    return;
  }

  chain.toggleTextAlign(align).run();
}
