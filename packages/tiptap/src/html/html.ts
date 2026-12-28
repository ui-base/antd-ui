/** 空文档占位 HTML */
const EMPTY_EDITOR_HTML = new Set(['', '<p></p>', '<p><br></p>']);

const LIST_ITEM_MEDIA_SELECTOR =
  'img, video, iframe, svg, table, hr, [data-youtube-video], [data-type="youtube"]';

function hasMeaningfulListItemContent(li: HTMLElement): boolean {
  const clone = li.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('br').forEach((el) => el.remove());
  const text = clone.textContent?.replace(/\u00a0/g, ' ').trim() ?? '';
  if (text.length > 0) return true;
  return clone.querySelector(LIST_ITEM_MEDIA_SELECTOR) !== null;
}

/** 移除无内容的 li，避免 Tiptap 解析 listItem 时报 RangeError */
export function removeEmptyListItems(html: string): string {
  if (!html.trim() || typeof DOMParser === 'undefined') return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');

  doc.body.querySelectorAll('li').forEach((li) => {
    if (!hasMeaningfulListItemContent(li as HTMLElement)) {
      li.remove();
    }
  });

  doc.body.querySelectorAll('ul, ol').forEach((list) => {
    if (list.querySelector('li') === null) {
      list.remove();
    }
  });

  return doc.body.innerHTML;
}

export function normalizeEditorHtml(html: string): string {
  if (EMPTY_EDITOR_HTML.has(html)) return '';
  if (typeof DOMParser === 'undefined') return html;
  const sanitized = removeEmptyListItems(html);
  if (EMPTY_EDITOR_HTML.has(sanitized)) return '';
  return sanitized;
}

/** ProseMirror 解析 HTML 时保留全部空白（含连续空格） */
export const RICH_TEXT_EDITOR_PARSE_OPTIONS = {
  preserveWhitespace: 'full' as const,
};
