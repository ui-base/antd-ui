import { removeEmptyListItems } from './html.ts';

const INLINE_TEXT_STYLE_PROPS = [
  'color',
  'font-size',
  'background-color',
  'font-family',
  'line-height',
];

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'LI',
  'TD',
  'TH',
  'BLOCKQUOTE',
  'SECTION',
  'ARTICLE',
]);

const INLINE_TAGS_WITH_STYLE = new Set([
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'A',
  'SPAN',
]);

function parseStyle(styleAttr: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const decl of styleAttr.split(';')) {
    const trimmed = decl.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = trimmed.slice(0, colonIdx).trim().toLowerCase();
    const val = trimmed.slice(colonIdx + 1).trim();
    if (val && val !== 'inherit' && val !== 'initial') {
      map.set(prop, val);
    }
  }
  return map;
}

function buildStyle(map: Map<string, string>): string {
  return Array.from(map.entries())
    .map(([key, value]) => `${key}: ${value}`)
    .join('; ');
}

function splitInlineTextStyles(styleMap: Map<string, string>) {
  const inline = new Map<string, string>();
  const remaining = new Map(styleMap);
  for (const prop of INLINE_TEXT_STYLE_PROPS) {
    const value = remaining.get(prop);
    if (value) {
      inline.set(prop, value);
      remaining.delete(prop);
    }
  }
  return { inline, remaining };
}

function wrapChildrenWithSpan(element: HTMLElement, inlineStyles: Map<string, string>) {
  if (inlineStyles.size === 0 || element.childNodes.length === 0) return;

  const span = element.ownerDocument.createElement('span');
  span.setAttribute('style', buildStyle(inlineStyles));
  while (element.firstChild) {
    span.appendChild(element.firstChild);
  }
  element.appendChild(span);
}

function transferInlineTextStyles(element: HTMLElement) {
  const styleAttr = element.getAttribute('style');
  if (!styleAttr) return;

  const { inline, remaining } = splitInlineTextStyles(parseStyle(styleAttr));
  if (inline.size === 0) return;

  if (remaining.size > 0) {
    element.setAttribute('style', buildStyle(remaining));
  } else {
    element.removeAttribute('style');
  }

  wrapChildrenWithSpan(element, inline);
}

function convertFontTags(doc: Document) {
  doc.querySelectorAll('font').forEach((fontEl) => {
    const font = fontEl as HTMLElement;
    const span = doc.createElement('span');
    const color = font.getAttribute('color');
    if (color) {
      span.style.color = color;
    }
    while (font.firstChild) {
      span.appendChild(font.firstChild);
    }
    font.replaceWith(span);
  });
}

function normalizeLazyImages(doc: Document) {
  doc.querySelectorAll('img').forEach((imgEl) => {
    const img = imgEl as HTMLImageElement;
    const src = img.getAttribute('src');
    if (src && !src.startsWith('data:')) return;

    const fallback =
      img.getAttribute('data-src') ||
      img.getAttribute('data-original') ||
      img.getAttribute('data-lazy-src') ||
      img.getAttribute('data-actualsrc');
    if (fallback) {
      img.setAttribute('src', fallback);
    }
  });
}

function replaceUnsupportedTags(doc: Document) {
  doc.querySelectorAll('section, article').forEach((el) => {
    const div = doc.createElement('div');
    div.innerHTML = el.innerHTML;
    for (const attr of Array.from(el.attributes)) {
      div.setAttribute(attr.name, attr.value);
    }
    el.replaceWith(div);
  });
}

function removeNoiseNodes(doc: Document) {
  doc
    .querySelectorAll('script, style, meta, link, noscript')
    .forEach((el) => el.remove());
}

/** 粘贴前预处理 HTML，尽量保留文字样式并修复常见富文本来源的结构问题 */
export function transformPastedEditorHtml(html: string): string {
  if (!html.trim() || typeof DOMParser === 'undefined') return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');
  removeNoiseNodes(doc);
  replaceUnsupportedTags(doc);
  convertFontTags(doc);
  normalizeLazyImages(doc);

  doc.body.querySelectorAll('*').forEach((node) => {
    const element = node as HTMLElement;
    const tag = element.tagName;
    if (BLOCK_TAGS.has(tag) || INLINE_TAGS_WITH_STYLE.has(tag)) {
      transferInlineTextStyles(element);
    }
  });

  return removeEmptyListItems(doc.body.innerHTML);
}

/** 判断剪贴板 HTML 是否仅为单张图片（浏览器复制图片时的常见格式） */
export function isPasteImageOnlyHtml(html: string): boolean {
  const trimmed = html.trim();
  if (!trimmed || typeof DOMParser === 'undefined') return false;

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const body = doc.body;
  const images = body.querySelectorAll('img');
  if (images.length !== 1) return false;

  const clone = body.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('img, meta, br').forEach((el) => el.remove());
  const text = clone.textContent?.replace(/\u00a0/g, ' ').trim() ?? '';
  return text.length === 0;
}

export function pastedHtmlContainsImages(html: string): boolean {
  if (!html.trim() || typeof DOMParser === 'undefined') return false;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.querySelector('img[src], img[data-src], img[data-original]') !== null;
}
