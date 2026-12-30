/** 触屏上，发送返回后再 `focus()` 只会点亮边框，光标和键盘都不会出来。 */
export function needsSoftKeyboard(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return Boolean(
    window.matchMedia?.('(pointer: coarse)').matches ||
    window.matchMedia?.('(hover: none)').matches,
  );
}

/**
 * 在点击手势里聚焦一个不弹键盘的占位输入框，真实输入框保持原样。
 * 发送成功后把焦点交给真实输入框；失败或组件卸载时收起占位框。
 */
export function holdSoftKeyboard(
  anchor: HTMLInputElement | null,
): (handover: boolean) => void {
  if (!anchor || typeof document === 'undefined' || !needsSoftKeyboard()) {
    return () => {};
  }

  const mode = anchor.inputMode === 'text' ? 'text' : 'numeric';
  const dummy = document.createElement('input');
  dummy.setAttribute('aria-hidden', 'true');
  dummy.tabIndex = -1;
  dummy.autocomplete = 'off';
  dummy.inputMode = 'none';
  const rect = anchor.getBoundingClientRect();
  dummy.style.position = 'fixed';
  dummy.style.top = `${rect.top}px`;
  dummy.style.left = `${rect.left}px`;
  dummy.style.width = '1px';
  dummy.style.height = '1px';
  dummy.style.margin = '0';
  dummy.style.padding = '0';
  dummy.style.border = '0';
  // 不小于 16px，避免 iOS 聚焦时放大页面。不用 opacity: 0，否则部分浏览器不认这次聚焦。
  dummy.style.fontSize = '16px';
  dummy.style.color = 'transparent';
  dummy.style.caretColor = 'transparent';
  dummy.style.background = 'transparent';
  document.body.appendChild(dummy);
  dummy.focus({ preventScroll: true });

  let released = false;
  return (handover) => {
    if (released) {
      return;
    }
    released = true;
    if (!dummy.isConnected) {
      return;
    }
    if (handover) {
      dummy.inputMode = mode;
      anchor.focus({ preventScroll: true });
      anchor.setSelectionRange(anchor.value.length, anchor.value.length);
    } else {
      dummy.blur();
    }
    window.setTimeout(() => {
      dummy.remove();
    }, 0);
  };
}
