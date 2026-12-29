import type { CSSObject, Transformer } from '@ant-design/cssinjs';

/** 移动端 class，挂在 `document.documentElement` 上。业务可用 `html.antd-ui-mobile` 写 H5 样式。 */
export const MOBILE_CLASS = 'antd-ui-mobile';

/**
 * 触屏守卫。`:hover` 只在 `html` 未挂移动端 class 时生效。
 * 用 `:where()` 包住 html 条件，避免改写后抬高特异性、压过禁用态文字颜色。
 */
export const HOVER_GUARD = `:where(html:not(.${MOBILE_CLASS}))`;
/**
 * 触屏按下态。触屏下把原来的 hover 反馈接到 `:active`。
 * 同样用 `:where()`，保持与原始 hover 选择器相同的特异性。
 */
export const TOUCH_SELECTOR = `:where(html.${MOBILE_CLASS})`;
const HOVER_PSEUDO = /(^|[^\\]):hover\b/;
const HOVER_PSEUDO_ALL = /(^|[^\\]):hover\b/g;
/**
 * 触屏按下态跳过禁用元素。
 * 覆盖原生 disabled、aria-disabled，以及 antd 的 `-disabled` class
 *（如 Typography.Link、href 按钮）。包在 `:where()` 里，避免抬高特异性。
 */
export const ACTIVE_DISABLED_GUARD =
  ':where(:not(:disabled):not([disabled]):not([aria-disabled="true"]):not([class*="-disabled"]))';

/** 按顶层逗号拆分选择器，忽略括号内的逗号。 */
function splitSelectors(selector: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;

  for (const char of selector) {
    if (char === '(') {
      depth += 1;
    } else if (char === ')') {
      depth = Math.max(0, depth - 1);
    }

    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  if (current) {
    parts.push(current);
  }

  return parts;
}

function toActiveSelector(selector: string): string {
  return selector.replace(HOVER_PSEUDO_ALL, `$1:active${ACTIVE_DISABLED_GUARD}`);
}

function withParent(selector: string, nested: boolean): string {
  // 嵌套 key 不含 & 时，cssinjs 会把父级拼到前面；用 & 接住父级。
  if (nested && !selector.includes('&')) {
    return `& ${selector}`;
  }
  return selector;
}

function rewriteHoverPart(selector: string, nested: boolean): string {
  const trimmed = selector.trim();
  if (!trimmed || !HOVER_PSEUDO.test(trimmed) || trimmed.includes(HOVER_GUARD)) {
    return trimmed;
  }

  const hoverSelector = `${HOVER_GUARD} ${withParent(trimmed, nested)}`;
  const activeSelector = `${TOUCH_SELECTOR} ${withParent(toActiveSelector(trimmed), nested)}`;
  return `${hoverSelector}, ${activeSelector}`;
}

function rewriteSelector(selector: string, nested: boolean): string {
  if (!HOVER_PSEUDO.test(selector) || selector.includes(HOVER_GUARD)) {
    return selector;
  }

  return splitSelectors(selector)
    .map((part) => rewriteHoverPart(part, nested))
    .join(', ');
}

/** 让完整选择器里的 `:hover` 只在非触屏模式生效，触屏下改到未禁用元素的 `:active`。 */
export function rewriteHoverSelector(selector: string): string {
  return rewriteSelector(selector, false);
}

/** 改写 cssinjs 样式对象里的 `:hover` 选择器。 */
export function rewriteHoverCssObject(cssObj: CSSObject): CSSObject {
  const next: CSSObject = {};

  for (const [key, value] of Object.entries(cssObj)) {
    next[rewriteSelector(key, true)] = value;
  }

  return next;
}

/** 在 antd 样式写入文档前改写 `:hover`。 */
export const hoverTransformer: Transformer = {
  visit: rewriteHoverCssObject,
};

const NESTED_AT_RULE =
  /^(media|supports|layer|container|scope|starting-style|document)$/i;

type CssCursor = {
  css: string;
  i: number;
};

function rewriteCssSelector(selector: string): string {
  if (!HOVER_PSEUDO.test(selector)) {
    return selector;
  }

  const leading = selector.match(/^\s*/)?.[0] ?? '';
  const trailing = selector.match(/\s*$/)?.[0] ?? '';
  return `${leading}${rewriteHoverSelector(selector.trim())}${trailing}`;
}

function peek(cursor: CssCursor): string {
  return cursor.css[cursor.i] ?? '';
}

function eof(cursor: CssCursor): boolean {
  return cursor.i >= cursor.css.length;
}

function skipComment(cursor: CssCursor): string {
  if (cursor.css[cursor.i] !== '/' || cursor.css[cursor.i + 1] !== '*') {
    return '';
  }

  const start = cursor.i;
  cursor.i += 2;
  while (
    !eof(cursor) &&
    !(cursor.css[cursor.i] === '*' && cursor.css[cursor.i + 1] === '/')
  ) {
    cursor.i += 1;
  }
  if (!eof(cursor)) {
    cursor.i += 2;
  }
  return cursor.css.slice(start, cursor.i);
}

function readTrivia(cursor: CssCursor): string {
  let out = '';
  while (!eof(cursor)) {
    const comment = skipComment(cursor);
    if (comment) {
      out += comment;
      continue;
    }
    if (/\s/.test(peek(cursor))) {
      out += peek(cursor);
      cursor.i += 1;
      continue;
    }
    break;
  }
  return out;
}

function readString(cursor: CssCursor): string {
  const quote = peek(cursor);
  if (quote !== '"' && quote !== "'") {
    return '';
  }

  const start = cursor.i;
  cursor.i += 1;
  while (!eof(cursor)) {
    const char = peek(cursor);
    cursor.i += 1;
    if (char === '\\' && !eof(cursor)) {
      cursor.i += 1;
      continue;
    }
    if (char === quote) {
      break;
    }
  }
  return cursor.css.slice(start, cursor.i);
}

function skipIgnored(cursor: CssCursor): void {
  while (!eof(cursor)) {
    if (skipComment(cursor)) {
      continue;
    }
    if (readString(cursor)) {
      continue;
    }
    break;
  }
}

function readUntil(cursor: CssCursor, stops: string): string {
  const start = cursor.i;
  let depth = 0;

  while (!eof(cursor)) {
    skipIgnored(cursor);
    if (eof(cursor)) {
      break;
    }

    const char = peek(cursor);
    if (char === '(' || char === '[') {
      depth += 1;
      cursor.i += 1;
      continue;
    }
    if (char === ')' || char === ']') {
      depth = Math.max(0, depth - 1);
      cursor.i += 1;
      continue;
    }
    if (depth === 0 && stops.includes(char)) {
      break;
    }
    cursor.i += 1;
  }

  return cursor.css.slice(start, cursor.i);
}

function readBalancedBlock(cursor: CssCursor): string {
  const start = cursor.i;
  let depth = 1;

  while (!eof(cursor) && depth > 0) {
    skipIgnored(cursor);
    if (eof(cursor)) {
      break;
    }

    const char = peek(cursor);
    cursor.i += 1;
    if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    }
  }

  if (depth === 0) {
    cursor.i -= 1;
  }
  return cursor.css.slice(start, cursor.i);
}

function readIdent(cursor: CssCursor): string {
  const start = cursor.i;
  while (!eof(cursor) && /[A-Za-z0-9_-]/.test(peek(cursor))) {
    cursor.i += 1;
  }
  return cursor.css.slice(start, cursor.i);
}

function looksLikeNestedRule(cursor: CssCursor): boolean {
  const snapshot = cursor.i;
  skipIgnored(cursor);
  if (eof(cursor) || peek(cursor) === '}' || peek(cursor) === ';') {
    cursor.i = snapshot;
    return false;
  }
  if (peek(cursor) === '@') {
    cursor.i = snapshot;
    return true;
  }

  readUntil(cursor, '{};');
  const found = peek(cursor) === '{';
  cursor.i = snapshot;
  return found;
}

function parseDeclarationList(cursor: CssCursor): string {
  let out = '';

  while (!eof(cursor) && peek(cursor) !== '}') {
    out += readTrivia(cursor);
    if (eof(cursor) || peek(cursor) === '}') {
      break;
    }

    if (looksLikeNestedRule(cursor)) {
      out += peek(cursor) === '@' ? parseAtRule(cursor) : parseStyleRule(cursor);
      continue;
    }

    out += readUntil(cursor, ';{}');
    if (peek(cursor) === ';') {
      out += ';';
      cursor.i += 1;
    } else if (peek(cursor) === '{') {
      // 声明列表里意外遇到块，按嵌套规则吞掉，避免把后续 CSS 读坏。
      out += '{';
      cursor.i += 1;
      out += parseDeclarationList(cursor);
      if (peek(cursor) === '}') {
        out += '}';
        cursor.i += 1;
      }
    }
  }

  return out;
}

function parseStyleRule(cursor: CssCursor): string {
  const selector = readUntil(cursor, '{');
  if (peek(cursor) !== '{') {
    return selector;
  }

  cursor.i += 1;
  const body = parseDeclarationList(cursor);
  let close = '';
  if (peek(cursor) === '}') {
    close = '}';
    cursor.i += 1;
  }
  return `${rewriteCssSelector(selector)}{${body}${close}`;
}

function parseAtRule(cursor: CssCursor): string {
  cursor.i += 1;
  const name = readIdent(cursor);
  const prelude = readUntil(cursor, '{;');

  if (peek(cursor) === ';') {
    cursor.i += 1;
    return `@${name}${prelude};`;
  }
  if (peek(cursor) !== '{') {
    return `@${name}${prelude}`;
  }

  cursor.i += 1;
  if (NESTED_AT_RULE.test(name)) {
    const inner = parseRuleList(cursor, true);
    let close = '';
    if (peek(cursor) === '}') {
      close = '}';
      cursor.i += 1;
    }
    return `@${name}${prelude}{${inner}${close}`;
  }

  const inner = readBalancedBlock(cursor);
  let close = '';
  if (peek(cursor) === '}') {
    close = '}';
    cursor.i += 1;
  }
  return `@${name}${prelude}{${inner}${close}`;
}

function parseRuleList(cursor: CssCursor, stopAtBrace: boolean): string {
  let out = '';

  while (!eof(cursor)) {
    if (stopAtBrace && peek(cursor) === '}') {
      break;
    }

    out += readTrivia(cursor);
    if (eof(cursor) || (stopAtBrace && peek(cursor) === '}')) {
      break;
    }

    out += peek(cursor) === '@' ? parseAtRule(cursor) : parseStyleRule(cursor);
  }

  return out;
}

/** 改写已序列化 CSS 文本里的 `:hover` 选择器，供 head 中的 `<style>` 使用。 */
export function rewriteHoverCssText(css: string): string {
  if (!css.includes(':hover')) {
    return css;
  }

  return parseRuleList({ css, i: 0 }, false);
}
