import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { ConfigProvider, Input, Select, theme } from 'antd';
import { useContext, useEffect, useMemo, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { OptionList } from './option-list.tsx';
import { filterOptions, flattenOptions } from './options.ts';
import { createAdaptiveSelectTokenStyle, ensureAdaptiveSelectStyles } from './styles.ts';
import type { OwnProps } from './types.ts';

function toArray(value: OwnProps['value']): Array<string | number> {
  if (value === undefined || value === null) {
    return [];
  }
  return (Array.isArray(value) ? value : [value]) as Array<string | number>;
}

function readLocaleText(localeText: ReactNode | undefined, fallback: string): ReactNode {
  return localeText ?? fallback;
}

/** H5 选择器：底部抽屉 + 选项列表。搜索只过滤当前选项。 */
export const MobileSelect: FC<OwnProps> = (props) => {
  const { locale, renderEmpty } = useContext(ConfigProvider.ConfigContext);
  const { token } = theme.useToken();
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState(props.defaultValue);
  const [draft, setDraft] = useState<OwnProps['value']>(
    props.value ?? props.defaultValue,
  );
  const [keyword, setKeyword] = useState('');
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const multiple = props.mode === 'multiple' || props.mode === 'tags';
  const options = useMemo(
    () => flattenOptions(props.options, props.fieldNames),
    [props.fieldNames, props.options],
  );
  const { title, okText, cancelText, maxHeight, ...selectProps } = props;
  const visibleOptions = useMemo(
    () => filterOptions(options, keyword),
    [keyword, options],
  );
  const tokenStyle = useMemo(() => createAdaptiveSelectTokenStyle(token), [token]);
  const emptyText =
    props.notFoundContent !== undefined
      ? props.notFoundContent
      : (renderEmpty?.('Select') ??
        readLocaleText(locale?.Empty?.description, '暂无数据'));

  useEffect(() => {
    ensureAdaptiveSelectStyles();
  }, []);

  const close = () => {
    setOpen(false);
    setKeyword('');
    props.onOpenChange?.(false);
  };

  const commit = (nextValue: OwnProps['value']) => {
    if (props.value === undefined) {
      setInnerValue(nextValue);
    }
    const selected = multiple
      ? options.filter((option) => toArray(nextValue).includes(option.value))
      : options.find((option) => option.value === nextValue);
    props.onChange?.(nextValue as never, selected as never);
    close();
  };

  return (
    <>
      <Select
        {...selectProps}
        open={false}
        showSearch={false}
        value={mergedValue}
        onOpenChange={(nextOpen) => {
          if (props.disabled || props.loading) {
            return;
          }
          if (nextOpen) {
            setDraft(mergedValue);
            setOpen(true);
            props.onOpenChange?.(true);
          }
        }}
      />
      <AdaptiveSelectOverlay
        className="antd-ui-adaptive-select-drawer"
        open={open}
        title={title}
        okText={okText}
        cancelText={cancelText}
        bodyStyle={tokenStyle}
        maxHeight={maxHeight}
        onClose={close}
        onOk={() => {
          commit(draft);
        }}
      >
        {props.showSearch ? (
          <div className="antd-ui-adaptive-select-search">
            <Input
              allowClear
              value={keyword}
              placeholder={
                typeof props.placeholder === 'string' ? props.placeholder : undefined
              }
              onChange={(event) => {
                setKeyword(event.target.value);
              }}
            />
          </div>
        ) : null}
        {visibleOptions.length ? (
          <OptionList
            options={visibleOptions}
            multiple={multiple}
            value={draft as string | number | Array<string | number> | undefined}
            selectedIcon={
              typeof props.menuItemSelectedIcon === 'function'
                ? undefined
                : props.menuItemSelectedIcon
            }
            onToggle={(value) => {
              if (!multiple) {
                setDraft(value);
                return;
              }
              const current = toArray(draft);
              setDraft(
                current.includes(value)
                  ? current.filter((item) => item !== value)
                  : [...current, value],
              );
            }}
          />
        ) : (
          <div className="antd-ui-adaptive-select-empty">{emptyText}</div>
        )}
      </AdaptiveSelectOverlay>
    </>
  );
};
