import { rewriteHoverCssText } from './touch-hover';

let watchCount = 0;
let observer: MutationObserver | null = null;

function asStyleElement(node: Node | null): HTMLStyleElement | null {
  if (node?.nodeName === 'STYLE') {
    return node as HTMLStyleElement;
  }
  return null;
}

function rewriteStyleElement(style: HTMLStyleElement): void {
  const css = style.textContent ?? '';
  const next = rewriteHoverCssText(css);
  if (next !== css) {
    style.textContent = next;
  }
}

function collectStyleElements(node: Node, into: Set<HTMLStyleElement>): void {
  const self = asStyleElement(node);
  if (self) {
    into.add(self);
    return;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    const parent = asStyleElement(node.parentNode);
    if (parent) {
      into.add(parent);
    }
    return;
  }

  if (node instanceof Element || node instanceof DocumentFragment) {
    for (const style of node.querySelectorAll('style')) {
      into.add(style);
    }
  }
}

function rewriteHeadStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  for (const style of document.head.querySelectorAll('style')) {
    rewriteStyleElement(style);
  }
}

function onHeadMutations(mutations: MutationRecord[]): void {
  const styles = new Set<HTMLStyleElement>();

  for (const mutation of mutations) {
    if (mutation.type === 'characterData') {
      collectStyleElements(mutation.target, styles);
      continue;
    }

    const targetStyle = asStyleElement(mutation.target);
    if (targetStyle) {
      styles.add(targetStyle);
    }

    for (const node of mutation.addedNodes) {
      collectStyleElements(node, styles);
    }
  }

  for (const style of styles) {
    rewriteStyleElement(style);
  }
}

/**
 * 开始监听 `head` 中 `<style>` 的新增与内容变化，并改写其中的 `:hover`。
 * 成功开始监听时返回 `true`，调用方仅在此时配对 `releaseHoverStyleWatch`。
 */
export function acquireHoverStyleWatch(): boolean {
  if (
    typeof document === 'undefined' ||
    typeof MutationObserver === 'undefined' ||
    !document.head
  ) {
    return false;
  }

  if (watchCount === 0) {
    observer = new MutationObserver(onHeadMutations);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    rewriteHeadStyles();
  }

  watchCount += 1;
  return true;
}

/** 与 `acquireHoverStyleWatch` 成对调用；最后一个实例卸载后停止监听。 */
export function releaseHoverStyleWatch(): void {
  watchCount = Math.max(0, watchCount - 1);
  if (watchCount === 0) {
    observer?.disconnect();
    observer = null;
  }
}
