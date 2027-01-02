/** 手机上标签栏可横向滚动时，把当前激活标签滚到中间。 */
export function scrollActiveTabToCenter(
  root: HTMLElement | null,
  behavior: ScrollBehavior = 'smooth',
): void {
  if (!root || typeof window === 'undefined') {
    return;
  }
  if (
    !root.classList.contains('antd-ui-adaptive-tabs-mobile') ||
    (!root.classList.contains('ant-tabs-top') &&
      !root.classList.contains('ant-tabs-bottom'))
  ) {
    return;
  }

  const tab = root.querySelector<HTMLElement>('.ant-tabs-tab.ant-tabs-tab-active');
  const wrap = tab?.closest('.ant-tabs-nav-wrap');
  if (!tab || !(wrap instanceof HTMLElement)) {
    return;
  }
  if (wrap.scrollWidth <= wrap.clientWidth + 1) {
    return;
  }

  tab.scrollIntoView({
    behavior,
    block: 'nearest',
    inline: 'center',
  });
}
