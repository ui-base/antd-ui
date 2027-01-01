import { InlineStyle, useIsMobile } from '@antd-ui/config-provider';
import { Pagination, theme } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FC } from 'react';
import { MobilePagination } from './mobile-pagination';
import {
  DEFAULT_PAGE_SIZE,
  clampPage,
  getPageCount,
  resolveAlign,
  resolveShowSizeChanger,
} from './page';
import {
  STYLE_ID,
  adaptivePaginationCss,
  createAdaptivePaginationTokenStyle,
  ensureAdaptivePaginationStyles,
} from './styles';
import type { OwnProps } from './types';

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

/**
 * 响应式分页。电脑上与 antd `Pagination` 用法相同。
 * 手机上只留左右箭头和当前页；长按箭头可看上一页、下一页。
 * 传入 `showQuickJumper` 时，当前页改成输入框，可以跳页。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 */
export const AdaptivePagination: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createAdaptivePaginationTokenStyle(token), [token]);
  const total = props.total ?? 0;
  const [innerCurrent, setInnerCurrent] = useState(props.defaultCurrent ?? 1);
  const [innerPageSize, setInnerPageSize] = useState(
    props.defaultPageSize ?? props.pageSize ?? DEFAULT_PAGE_SIZE,
  );
  const pageSize = props.pageSize ?? innerPageSize;
  const pageCount = getPageCount(total, pageSize);
  const current = clampPage(props.current ?? innerCurrent, pageCount);
  const disabled = props.disabled ?? false;
  const showSizeChanger = resolveShowSizeChanger(
    props.showSizeChanger,
    total,
    props.totalBoundaryShowSizeChanger,
  );
  const align = resolveAlign(props.align);

  useEffect(() => {
    ensureAdaptivePaginationStyles();
  }, []);

  function changePage(nextPage: number, nextPageSize = pageSize) {
    const nextCount = getPageCount(total, nextPageSize);
    const page = clampPage(nextPage, nextCount);
    if (props.current === undefined) {
      setInnerCurrent(page);
    }
    if (props.pageSize === undefined && nextPageSize !== pageSize) {
      setInnerPageSize(nextPageSize);
    }
    if (page !== current || nextPageSize !== pageSize) {
      props.onChange?.(page, nextPageSize);
    }
    if (nextPageSize !== pageSize) {
      props.onShowSizeChange?.(page, nextPageSize);
    }
  }

  if (!isMobile) {
    return (
      <>
        <InlineStyle id={STYLE_ID} css={adaptivePaginationCss} />
        <Pagination
          {...props}
          align={align}
          className={mergeClassName('antd-ui-adaptive-pagination', props.className)}
          style={{ ...tokenStyle, ...props.style } as CSSProperties}
        />
      </>
    );
  }

  if (props.hideOnSinglePage && pageCount <= 1) {
    return null;
  }

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptivePaginationCss} />
      <div
        className={mergeClassName(
          'antd-ui-adaptive-pagination',
          'antd-ui-adaptive-pagination-mobile',
          `antd-ui-adaptive-pagination-mobile-${align}`,
          props.className,
          props.rootClassName,
        )}
        style={{ ...tokenStyle, ...props.style } as CSSProperties}
      >
        <MobilePagination
          current={current}
          pageSize={pageSize}
          total={total}
          pageCount={pageCount}
          disabled={disabled}
          showTotal={props.showTotal}
          showSizeChanger={showSizeChanger}
          showQuickJumper={props.showQuickJumper}
          pageSizeOptions={props.pageSizeOptions}
          onPageChange={(page) => changePage(page)}
          onPageSizeChange={(nextPageSize) => changePage(1, nextPageSize)}
        />
      </div>
    </>
  );
};
