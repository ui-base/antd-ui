import { HolderOutlined } from '@ant-design/icons';
import { useContext } from 'react';
import type { FC, ReactNode } from 'react';
import { RowDragHandleContext } from './row-drag-context';

type OwnProps = {
  label: ReactNode;
  disabled?: boolean;
};

/** 行拖动手柄。只有按住这里才能调整顺序。 */
export const DragHandle: FC<OwnProps> = (props) => {
  const handle = useContext(RowDragHandleContext);
  const disabled = props.disabled || handle.disabled;

  return (
    <button
      type="button"
      className="antd-ui-adaptive-table-drag-handle"
      aria-label={typeof props.label === 'string' ? props.label : undefined}
      disabled={disabled}
      ref={handle.setActivatorNodeRef}
      {...handle.attributes}
      {...(disabled ? undefined : handle.listeners)}
    >
      {typeof props.label === 'string' ? <HolderOutlined /> : props.label}
    </button>
  );
};
