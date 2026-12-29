/** 提示与数字之间的间距。 */
const HINT_GAP = 12;

function copyInputFont(target: HTMLElement, style: CSSStyleDeclaration): void {
  target.style.fontSize = style.fontSize;
  target.style.fontFamily = style.fontFamily;
  target.style.fontWeight = style.fontWeight;
  target.style.fontStyle = style.fontStyle;
  target.style.fontVariantNumeric = style.fontVariantNumeric;
  target.style.letterSpacing = style.letterSpacing;
}

function measureText(measure: HTMLElement, text: string): number {
  measure.textContent = text;
  return measure.getBoundingClientRect().width;
}

/** 数字是否靠右对齐。 */
function isRightAligned(style: CSSStyleDeclaration): boolean {
  const rtl = style.direction === 'rtl';
  switch (style.textAlign) {
    case 'right':
    case '-webkit-right':
      return true;
    case 'left':
    case '-webkit-left':
      return false;
    case 'end':
      return !rtl;
    default:
      return rtl;
  }
}

/**
 * 计算灰色夹紧提示相对容器左侧的偏移。
 * 提示跟在数字末尾：从左到右时在数字右侧，从右到左时在数字左侧。
 * 剩余空间放不下（会压到后缀或增减按钮）时返回 `null`。
 */
export function measureClampHintLeft(
  wrap: HTMLElement,
  input: HTMLInputElement,
  measure: HTMLElement,
  hint: HTMLElement,
): number | null {
  const style = getComputedStyle(input);
  copyInputFont(measure, style);
  const textWidth = measureText(measure, input.value);

  const wrapRect = wrap.getBoundingClientRect();
  const inputRect = input.getBoundingClientRect();
  // 输入框本身不含前后缀，内容区就是提示可用的范围。
  const contentLeft = inputRect.left + (Number.parseFloat(style.paddingLeft) || 0);
  const contentRight = inputRect.right - (Number.parseFloat(style.paddingRight) || 0);
  let start = contentLeft;
  let end = contentRight;

  // 增减按钮浮在输入框上方，需要让开。
  const actions = Array.from(input.parentElement?.children ?? []).find((child) =>
    Array.from(child.classList).some((name) => name.endsWith('-actions')),
  );
  const actionsRect = actions?.getBoundingClientRect();
  if (actionsRect && actionsRect.width > 0) {
    if (actionsRect.left > (inputRect.left + inputRect.right) / 2) {
      end = Math.min(end, actionsRect.left);
    } else {
      start = Math.max(start, actionsRect.right);
    }
  }

  const hintWidth = hint.getBoundingClientRect().width;
  const left = isRightAligned(style)
    ? contentRight - textWidth - HINT_GAP - hintWidth
    : contentLeft + textWidth + HINT_GAP;

  // 没有布局信息时（宽度为 0）不做空间判断。
  if (inputRect.width > 0 && (left < start || left + hintWidth > end)) {
    return null;
  }
  return left - wrapRect.left - wrap.clientLeft;
}
