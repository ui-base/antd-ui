import Highlight from '@tiptap/extension-highlight';

function readBackgroundColor(element: HTMLElement): string | null {
  const styleAttr = element.getAttribute('style');
  if (styleAttr) {
    const decls = styleAttr
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean);
    for (let i = decls.length - 1; i >= 0; i -= 1) {
      const decl = decls[i];
      if (!decl) continue;
      const parts = decl.split(':');
      if (parts.length < 2) continue;
      const prop = parts[0]?.trim().toLowerCase();
      if (!prop) continue;
      const value = parts.slice(1).join(':').trim().replace(/['"]+/g, '');
      if (
        prop === 'background-color' &&
        value &&
        value !== 'transparent' &&
        value !== 'inherit'
      ) {
        return value;
      }
    }
  }

  const inlineBg = element.style.backgroundColor?.replace(/['"]+/g, '');
  if (inlineBg && inlineBg !== 'transparent') {
    return inlineBg;
  }

  return null;
}

/** 支持从 span 背景色解析高亮，便于粘贴外部富文本时保留底色 */
export const TiptapHighlight = Highlight.extend({
  parseHTML() {
    return [
      ...(this.parent?.() ?? []),
      {
        tag: 'span',
        consuming: false,
        getAttrs: (element) => {
          const color = readBackgroundColor(element);
          if (!color) return false;
          return { color };
        },
      },
    ];
  },
});
