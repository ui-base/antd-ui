import type { CSSObject, Transformer } from '@ant-design/cssinjs';

/** 触屏模式 class，挂在 `document.documentElement` 上。 */
export const TOUCH_CLASS = 'antd-ui-touch';

/**
 * 触屏守卫。`:hover` 只在 `html` 未挂触屏 class 时生效。
 * 用 `:where()` 包住 html 条件，避免改写后抬高特异性、压过禁用态文字颜色。
 */
export const HOVER_GUARD = `:where(html:not(.${TOUCH_CLASS}))`;
/**
 * 触屏按下态。触屏下把原来的 hover 反馈接到 `:active`。
 * 同样用 `:where()`，保持与原始 hover 选择器相同的特异性。
 */
export const TOUCH_SELECTOR = `:where(html.${TOUCH_CLASS})`;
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
