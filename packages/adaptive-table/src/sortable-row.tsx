import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useContext, useMemo } from 'react';
import type { CSSProperties, FC, HTMLAttributes, Ref } from 'react';
import { RowDragHandleContext, RowDragTableContext, toDragId } from './row-drag-context';
import type { RowDragHandleContextValue } from './row-drag-context';

type OwnProps = HTMLAttributes<HTMLTableRowElement> & {
  'data-row-key'?: string;
  'ref'?: Ref<HTMLTableRowElement>;
};

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) {
    return;
  }
  if (typeof ref === 'function') {
    ref(value);
    return;
  }
  ref.current = value;
}

/** 可拖动的表格行。位移只作用在当前行，手柄通过上下文拿到监听。 */
export const SortableRow: FC<OwnProps> = (props) => {
  const rowKey = props['data-row-key'];
  const { disabledKeys } = useContext(RowDragTableContext);
  const disabled = rowKey == null || disabledKeys.has(toDragId(rowKey));
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: rowKey ?? '',
    disabled: disabled || rowKey == null,
  });
  const { ref, style, className, ...restProps } = props;
  const rowStyle: CSSProperties = {
    ...style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 999 } : {}),
  };
  const handleContext = useMemo<RowDragHandleContextValue>(
    () => ({
      setActivatorNodeRef,
      listeners,
      attributes,
      disabled,
    }),
    [attributes, disabled, listeners, setActivatorNodeRef],
  );

  return (
    <RowDragHandleContext.Provider value={handleContext}>
      <tr
        {...restProps}
        ref={(node) => {
          setNodeRef(node);
          assignRef(ref, node);
        }}
        className={mergeClassName(
          className,
          isDragging ? 'antd-ui-adaptive-table-row-dragging' : undefined,
        )}
        style={rowStyle}
      />
    </RowDragHandleContext.Provider>
  );
};
