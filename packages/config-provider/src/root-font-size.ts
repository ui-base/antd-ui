type Holder = {
  id: symbol;
  fontSize: number;
};

const holders: Holder[] = [];
let previousFontSize: string | undefined;

function applyRootFontSize(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const html = document.documentElement;
  const current = holders[holders.length - 1];
  if (!current) {
    html.style.fontSize = previousFontSize ?? '';
    previousFontSize = undefined;
    return;
  }

  html.style.fontSize = `${current.fontSize}px`;
}

/** 把当前端正文字号写到 `html`，作为业务 `rem` 的基准。 */
export function acquireRootFontSize(id: symbol, fontSize: number): void {
  if (typeof document === 'undefined') {
    return;
  }

  if (holders.length === 0) {
    previousFontSize = document.documentElement.style.fontSize;
  }

  const index = holders.findIndex((item) => item.id === id);
  if (index >= 0) {
    holders[index] = { id, fontSize };
  } else {
    holders.push({ id, fontSize });
  }

  applyRootFontSize();
}

/** 释放当前宿主占用的根字号；没有剩余宿主时恢复原先的 `html` 字号。 */
export function releaseRootFontSize(id: symbol): void {
  if (typeof document === 'undefined') {
    return;
  }

  const index = holders.findIndex((item) => item.id === id);
  if (index >= 0) {
    holders.splice(index, 1);
  }

  applyRootFontSize();
}
