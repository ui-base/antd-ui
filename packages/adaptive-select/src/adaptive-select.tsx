import { useIsMobile } from '@antd-ui/config-provider';
import { CheckOutlined } from '@ant-design/icons';
import { Select } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';
import { MobileSelect } from './mobile-select.tsx';
import type { OwnProps } from './types.ts';

/**
 * 响应式选择器。PC 使用 antd Select 下拉；H5 使用底部抽屉和选项列表。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 */
export const AdaptiveSelect: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const [innerValue, setInnerValue] = useState(props.defaultValue);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const mergedProps: OwnProps = {
    ...props,
    value: mergedValue,
    style: {
      maxWidth: '100%',
      ...props.style,
    },
    onChange: (value, option) => {
      if (props.value === undefined) {
        setInnerValue(value);
      }
      props.onChange?.(value, option);
    },
  };

  if (!isMobile) {
    const { title, okText, cancelText, maxHeight, menuItemSelectedIcon, ...selectProps } =
      mergedProps;
    void title;
    void okText;
    void cancelText;
    void maxHeight;
    return (
      <Select
        menuItemSelectedIcon={
          menuItemSelectedIcon !== undefined ? (
            menuItemSelectedIcon
          ) : (
            <CheckOutlined aria-hidden />
          )
        }
        {...selectProps}
      />
    );
  }

  return <MobileSelect {...mergedProps} />;
};
