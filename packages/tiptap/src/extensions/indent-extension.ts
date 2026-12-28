import { Extension, type CommandProps, type Editor } from '@tiptap/react';

export interface TiptapIndentOptions {
  types: string[];
  minLevel: number;
  maxLevel: number;
}

function shouldHandleTabIndent(editor: Editor): boolean {
  if (!editor.isEditable) return false;
  if (editor.isActive('codeBlock')) return false;
  if (
    editor.isActive('table') ||
    editor.isActive('tableCell') ||
    editor.isActive('tableHeader')
  ) {
    return false;
  }
  return true;
}

export const TiptapIndent = Extension.create<TiptapIndentOptions>({
  name: 'tiptapBlockIndent',
  priority: 1000,

  addOptions() {
    return {
      types: ['paragraph', 'heading', 'blockquote'],
      minLevel: 0,
      maxLevel: 8,
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element: HTMLElement) => {
              const level = Number(element.getAttribute('data-indent'));
              return level > this.options.minLevel ? level : null;
            },
            renderHTML: (attributes: Record<string, unknown>) => {
              const level = attributes['indent'] as number;
              if (!level || level <= this.options.minLevel) {
                return {};
              }
              return { 'data-indent': level };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    const setNodeIndentMarkup = (
      tr: typeof this.editor.state.tr,
      pos: number,
      delta: number,
    ) => {
      const node = tr.doc.nodeAt(pos);
      if (!node) return tr;

      const { minLevel, maxLevel } = this.options;
      const nextLevel = ((node.attrs['indent'] as number) || 0) + delta;
      const indent = Math.min(maxLevel, Math.max(minLevel, nextLevel));

      if (indent === node.attrs['indent']) return tr;

      const nodeAttrs = { ...node.attrs };
      if (indent > minLevel) {
        nodeAttrs['indent'] = indent;
      } else {
        delete nodeAttrs['indent'];
      }
      return tr.setNodeMarkup(pos, node.type, nodeAttrs, node.marks);
    };

    const updateIndentLevel = (tr: typeof this.editor.state.tr, delta: number) => {
      const { doc, selection } = tr;
      if (!doc || !selection) return tr;

      const { from, to } = selection;
      doc.nodesBetween(from, to, (node, pos) => {
        if (this.options.types.includes(node.type.name)) {
          tr = setNodeIndentMarkup(tr, pos, delta);
          return false;
        }
        return true;
      });

      return tr;
    };

    const applyIndent = (direction: number) => () => (props: CommandProps) => {
      let { tr, state, dispatch } = props;
      tr = tr.setSelection(state.selection);
      tr = updateIndentLevel(tr, direction);
      if (tr.docChanged) {
        dispatch?.(tr);
        return true;
      }
      return false;
    };

    return {
      increaseIndent: applyIndent(1),
      decreaseIndent: applyIndent(-1),
    } as Record<string, () => (props: CommandProps) => boolean>;
  },

  addKeyboardShortcuts() {
    return {
      'Tab': () => {
        if (!shouldHandleTabIndent(this.editor)) return false;
        increaseEditorIndent(this.editor);
        return true;
      },
      'Shift-Tab': () => {
        if (!shouldHandleTabIndent(this.editor)) return false;
        decreaseEditorIndent(this.editor);
        return true;
      },
    };
  },
});

type IndentChain = ReturnType<Editor['chain']> & {
  increaseIndent: () => IndentChain;
  decreaseIndent: () => IndentChain;
};

type IndentCan = ReturnType<Editor['can']> & {
  increaseIndent: () => boolean;
  decreaseIndent: () => boolean;
};

export function increaseEditorIndent(editor: Editor): boolean {
  if ((editor.can() as IndentCan).sinkListItem('listItem')) {
    return editor.chain().focus().sinkListItem('listItem').run();
  }
  return (editor.chain().focus() as IndentChain).increaseIndent().run();
}

export function decreaseEditorIndent(editor: Editor): boolean {
  if ((editor.can() as IndentCan).liftListItem('listItem')) {
    return editor.chain().focus().liftListItem('listItem').run();
  }
  return (editor.chain().focus() as IndentChain).decreaseIndent().run();
}

export function canIncreaseEditorIndent(editor: Editor): boolean {
  const can = editor.can() as IndentCan;
  return can.sinkListItem('listItem') || can.increaseIndent();
}

export function canDecreaseEditorIndent(editor: Editor): boolean {
  const can = editor.can() as IndentCan;
  return can.liftListItem('listItem') || can.decreaseIndent();
}
