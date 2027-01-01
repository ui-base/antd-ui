import { InlineStyle, useIsMobile, useTranslate } from '@antd-ui/config-provider';
import { AdaptivePagination } from '@antd-ui/adaptive-pagination';
import { Table, theme } from 'antd';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { TableColumnsType, TableProps } from 'antd';
import { applyMobileXScroll } from './columns';
import {
  DEFAULT_TABLE_PAGE_SIZE,
  resolveMobilePaginationAlign,
  resolvePaginationTotal,
  resolveTablePagination,
  withCenteredPagination,
} from './pagination';
import {
  DEFAULT_DRAG_COLUMN_WIDTH,
  DRAG_COLUMN_KEY,
  MOBILE_DRAG_COLUMN_WIDTH,
  resolveRowDragConfig,
} from './drag';
import { DragHandle } from './drag-handle';
import { i18n } from './i18n/index';
import { RowDragTable } from './row-drag-table';
import { SortableRow } from './sortable-row';
import { findScrollParent, mergeSticky } from './sticky';
import { bindStickyScroll } from './sticky-scroll';
import {
  adaptiveTableCss,
  createAdaptiveTableTokenStyle,
  ensureAdaptiveTableStyles,
  STYLE_ID,
} from './styles';
import type { OwnProps } from './types';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function mergeScroll<RecordType extends object>(
  scroll: TableProps<RecordType>['scroll'],
  isMobile: boolean,
  sticky: TableProps<RecordType>['sticky'],
): TableProps<RecordType>['scroll'] {
  if (scroll?.x != null) {
    return scroll;
  }
  // sticky 会把表头和表身拆成两块。不设横向滚动时，表头会被裁切，表身仍按内容撑开。
  if (!isMobile && !sticky) {
    return scroll;
  }
  return { ...scroll, x: 'max-content' };
}

function mergeMobileRowSelection<RecordType extends object>(
  rowSelection: TableProps<RecordType>['rowSelection'],
  isMobile: boolean,
): TableProps<RecordType>['rowSelection'] {
  if (!isMobile || !rowSelection) {
    return rowSelection;
  }
  return {
    ...rowSelection,
    fixed: rowSelection.fixed ?? 'start',
  };
}

function mergeMobileExpandable<RecordType extends object>(
  expandable: TableProps<RecordType>['expandable'],
  expandedRowRender: TableProps<RecordType>['expandedRowRender'],
  isMobile: boolean,
): TableProps<RecordType>['expandable'] {
  if (!isMobile || (!expandable && !expandedRowRender)) {
    return expandable;
  }

  return {
    ...expandable,
    expandedRowRender: expandable?.expandedRowRender ?? expandedRowRender,
    fixed: expandable?.fixed ?? 'start',
  };
}

function createDragColumn<RecordType extends object>(options: {
  isMobile: boolean;
  columnWidth?: number | string;
  columnTitle?: ReactNode;
  handleLabel: ReactNode;
}): NonNullable<TableColumnsType<RecordType>>[number] {
  const width =
    options.columnWidth ??
    (options.isMobile ? MOBILE_DRAG_COLUMN_WIDTH : DEFAULT_DRAG_COLUMN_WIDTH);

  return {
    key: DRAG_COLUMN_KEY,
    title: options.columnTitle,
    width,
    align: 'center',
    fixed: options.isMobile ? 'start' : undefined,
    className: 'antd-ui-adaptive-table-drag-col',
    render: () => <DragHandle label={options.handleLabel} />,
  };
}

const AdaptiveTableRoot = <RecordType extends object = Record<string, unknown>>(
  props: OwnProps<RecordType>,
) => {
  const isMobile = useIsMobile();
  const translate = useTranslate(i18n);
  const { token } = theme.useToken();
  const {
    mobileXScroll,
    columns,
    scroll,
    rowSelection,
    expandable,
    expandedRowRender,
    className,
    style,
    rowDrag,
    onRowDragEnd,
    components,
    dataSource,
    rowKey,
    sticky,
    pagination,
    onChange,
    ...tableProps
  } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const [stickyContainer, setStickyContainer] = useState<HTMLElement | Window | null>(
    null,
  );
  const rowDragConfig = resolveRowDragConfig(rowDrag);
  const handleLabel = rowDragConfig?.handleLabel ?? translate('dragHandle');
  const mergedColumns = useMemo(() => {
    const baseColumns = isMobile ? applyMobileXScroll(columns, mobileXScroll) : columns;
    if (!rowDragConfig || !baseColumns) {
      return baseColumns;
    }
    return [
      createDragColumn<RecordType>({
        isMobile,
        columnWidth: rowDragConfig.columnWidth,
        columnTitle: rowDragConfig.columnTitle,
        handleLabel,
      }),
      ...baseColumns,
    ];
  }, [columns, handleLabel, isMobile, mobileXScroll, rowDragConfig]);
  const mergedScroll = mergeScroll(scroll, isMobile, sticky);
  const mergedRowSelection = mergeMobileRowSelection(rowSelection, isMobile);
  const mergedExpandable = mergeMobileExpandable(expandable, expandedRowRender, isMobile);
  const mergedComponents = useMemo(() => {
    if (!rowDragConfig) {
      return components;
    }
    return {
      ...components,
      body: {
        ...components?.body,
        row: SortableRow,
      },
    };
  }, [components, rowDragConfig]);
  const tokenStyle = useMemo(() => createAdaptiveTableTokenStyle(token), [token]);
  const mergedSticky = mergeSticky(sticky, stickyContainer);
  const paginationConfig = resolveTablePagination(pagination);
  const [innerCurrent, setInnerCurrent] = useState(
    paginationConfig === false
      ? 1
      : (paginationConfig.current ?? paginationConfig.defaultCurrent ?? 1),
  );
  const [innerPageSize, setInnerPageSize] = useState(
    paginationConfig === false
      ? DEFAULT_TABLE_PAGE_SIZE
      : (paginationConfig.pageSize ??
          paginationConfig.defaultPageSize ??
          DEFAULT_TABLE_PAGE_SIZE),
  );
  const [innerTotal, setInnerTotal] = useState(() =>
    paginationConfig === false
      ? 0
      : resolvePaginationTotal(paginationConfig, dataSource?.length ?? 0),
  );
  const lastFiltersRef = useRef<
    Parameters<NonNullable<TableProps<RecordType>['onChange']>>[1]
  >({});
  const lastSorterRef = useRef<
    Parameters<NonNullable<TableProps<RecordType>['onChange']>>[2]
  >({});
  const mergedCurrent =
    paginationConfig === false ? 1 : (paginationConfig.current ?? innerCurrent);
  const mergedPageSize =
    paginationConfig === false
      ? DEFAULT_TABLE_PAGE_SIZE
      : (paginationConfig.pageSize ?? innerPageSize);
  const mergedTotal =
    paginationConfig === false ? 0 : (paginationConfig.total ?? innerTotal);
  const mobilePagination = isMobile && paginationConfig !== false;
  const mobilePaginationConfig = paginationConfig === false ? null : paginationConfig;
  const mergedPagination =
    paginationConfig === false
      ? false
      : withCenteredPagination(
          mobilePagination
            ? {
                ...paginationConfig,
                current: mergedCurrent,
                pageSize: mergedPageSize,
              }
            : paginationConfig,
        );

  useEffect(() => {
    ensureAdaptiveTableStyles();
  }, []);

  useEffect(() => {
    if (pagination === false || (pagination && pagination.total != null)) {
      return;
    }
    setInnerTotal(dataSource?.length ?? 0);
  }, [dataSource, pagination]);

  useIsomorphicLayoutEffect(() => {
    if (!sticky) {
      setStickyContainer(null);
      return;
    }
    if (sticky !== true && sticky.getContainer) {
      return;
    }
    setStickyContainer(findScrollParent(rootRef.current));
  }, [sticky]);

  const stickyEnabled = Boolean(sticky);
  useEffect(() => {
    if (!stickyEnabled || !rootRef.current) {
      return undefined;
    }
    return bindStickyScroll(rootRef.current);
  }, [stickyEnabled, isMobile, mergedColumns]);

  useIsomorphicLayoutEffect(() => {
    const pager = rootRef.current?.querySelector('.ant-table-pagination');
    if (!(pager instanceof HTMLElement)) {
      return;
    }
    if (mobilePagination) {
      pager.setAttribute('aria-hidden', 'true');
      pager.setAttribute('inert', '');
      return;
    }
    pager.removeAttribute('aria-hidden');
    pager.removeAttribute('inert');
  }, [mergedCurrent, mergedPageSize, mobilePagination]);

  const table = (
    <Table<RecordType>
      {...tableProps}
      dataSource={dataSource}
      rowKey={rowKey}
      columns={mergedColumns}
      scroll={mergedScroll}
      sticky={mergedSticky}
      pagination={mergedPagination}
      onChange={(nextPagination, filters, sorter, extra) => {
        lastFiltersRef.current = filters;
        lastSorterRef.current = sorter;
        if (nextPagination.current != null) {
          setInnerCurrent(nextPagination.current);
        }
        if (nextPagination.pageSize != null) {
          setInnerPageSize(nextPagination.pageSize);
        }
        if (nextPagination.total != null) {
          setInnerTotal(nextPagination.total);
        }
        onChange?.(nextPagination, filters, sorter, extra);
      }}
      rowSelection={mergedRowSelection}
      expandable={mergedExpandable}
      expandedRowRender={isMobile ? undefined : expandedRowRender}
      components={mergedComponents}
      className={mergeClassName(
        'antd-ui-adaptive-table',
        isMobile ? 'antd-ui-adaptive-table-mobile' : undefined,
        rowDragConfig ? 'antd-ui-adaptive-table-row-drag' : undefined,
        className,
      )}
      style={{ ...tokenStyle, ...style } as CSSProperties}
    />
  );

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptiveTableCss} />
      <div ref={rootRef} className="antd-ui-adaptive-table-wrap">
        {rowDragConfig ? (
          <RowDragTable
            dataSource={dataSource ?? []}
            rowKey={rowKey}
            config={rowDragConfig}
            onRowDragEnd={onRowDragEnd}
          >
            {table}
          </RowDragTable>
        ) : (
          table
        )}
        {mobilePagination && mobilePaginationConfig ? (
          <AdaptivePagination
            {...mobilePaginationConfig}
            align={
              mergedPagination === false
                ? undefined
                : resolveMobilePaginationAlign(mergedPagination)
            }
            current={mergedCurrent}
            pageSize={mergedPageSize}
            total={mergedTotal}
            onChange={(page, pageSize) => {
              if (mobilePaginationConfig.current === undefined) {
                setInnerCurrent(page);
              }
              if (mobilePaginationConfig.pageSize === undefined) {
                setInnerPageSize(pageSize);
              }
              mobilePaginationConfig.onChange?.(page, pageSize);
              if (pageSize !== mergedPageSize) {
                mobilePaginationConfig.onShowSizeChange?.(page, pageSize);
              }
              onChange?.(
                {
                  ...mobilePaginationConfig,
                  current: page,
                  pageSize,
                  total: mergedTotal,
                },
                lastFiltersRef.current,
                lastSorterRef.current,
                {
                  currentDataSource: [...(dataSource ?? [])],
                  action: 'paginate',
                },
              );
            }}
          />
        ) : null}
      </div>
    </>
  );
};

type AdaptiveTableComponent = (<RecordType extends object = Record<string, unknown>>(
  props: OwnProps<RecordType>,
) => ReactElement) & {
  SELECTION_COLUMN: typeof Table.SELECTION_COLUMN;
  EXPAND_COLUMN: typeof Table.EXPAND_COLUMN;
  SELECTION_ALL: typeof Table.SELECTION_ALL;
  SELECTION_INVERT: typeof Table.SELECTION_INVERT;
  SELECTION_NONE: typeof Table.SELECTION_NONE;
  Column: typeof Table.Column;
  ColumnGroup: typeof Table.ColumnGroup;
  Summary: typeof Table.Summary;
};

/**
 * 响应式表格。电脑上与 antd `Table` 用法相同。
 * 手机上自动横向滚动；传入 `mobileXScroll` 后，区间外的列分别钉在左右两侧。
 * 打开 `rowDrag` 后可拖动手柄调整行顺序。
 * 传入 `sticky` 后，表头贴在最近一层滚动容器的顶部。列比较宽时，表头、汇总行和表身一起横向滚动。
 * 手机上分页改用 `@antd-ui/adaptive-pagination`。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 */
export const AdaptiveTable = Object.assign(AdaptiveTableRoot, {
  SELECTION_COLUMN: Table.SELECTION_COLUMN,
  EXPAND_COLUMN: Table.EXPAND_COLUMN,
  SELECTION_ALL: Table.SELECTION_ALL,
  SELECTION_INVERT: Table.SELECTION_INVERT,
  SELECTION_NONE: Table.SELECTION_NONE,
  Column: Table.Column,
  ColumnGroup: Table.ColumnGroup,
  Summary: Table.Summary,
}) as AdaptiveTableComponent;
