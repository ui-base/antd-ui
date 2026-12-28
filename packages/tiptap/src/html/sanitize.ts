const DANGEROUS_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'OBJECT',
  'EMBED',
  'LINK',
  'META',
  'BASE',
  'FORM',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
]);

const SAFE_URI = /^(?:(?:https?|mailto|tel):|\/|#|\?)/i;
const SAFE_DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|bmp);/i;

function isSafeUri(value: string, allowDataImage: boolean): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (SAFE_URI.test(trimmed)) return true;
  return allowDataImage && SAFE_DATA_IMAGE.test(trimmed);
}

function isSafeIframeSrc(value: string): boolean {
  try {
    const url = new URL(value, 'https://localhost');
    return (
      url.protocol === 'https:' &&
      (url.hostname === 'www.youtube.com' ||
        url.hostname === 'youtube.com' ||
        url.hostname === 'www.youtube-nocookie.com' ||
        url.hostname === 'youtube-nocookie.com')
    );
  } catch {
    return false;
  }
}

function sanitizeWithDom(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  doc.body.querySelectorAll('*').forEach((node) => {
    const element = node as HTMLElement;
    if (DANGEROUS_TAGS.has(element.tagName)) {
      element.remove();
      return;
    }

    if (element.tagName === 'IFRAME') {
      const src = element.getAttribute('src') ?? '';
      if (!isSafeIframeSrc(src)) {
        element.remove();
        return;
      }
    }

    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || name === 'srcdoc') {
        element.removeAttribute(attr.name);
        continue;
      }
      if (name === 'href' && !isSafeUri(attr.value, false)) {
        element.removeAttribute(attr.name);
        continue;
      }
      if (
        (name === 'src' || name === 'xlink:href') &&
        !isSafeUri(attr.value, element.tagName === 'IMG')
      ) {
        if (!(element.tagName === 'IFRAME' && isSafeIframeSrc(attr.value))) {
          element.removeAttribute(attr.name);
        }
      }
    }
  });

  return doc.body.innerHTML;
}

function sanitizeWithRegex(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '');
}

/** 只读渲染前消毒 HTML，去掉脚本、事件属性和危险协议。 */
export function sanitizeReviewHtml(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return sanitizeWithRegex(html);
  }
  return sanitizeWithDom(html);
}
