import { InlineStyle } from '@antd-ui/config-provider';
import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { ConfigProvider, Input, Select, theme } from 'antd';
import { useContext, useEffect, useMemo, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { OptionList } from './option-list';
import { filterOptions, flattenOptions } from './options';
import {
  adaptiveSelectCss,
  createAdaptiveSelectTokenStyle,
  ensureAdaptiveSelectStyles,
  STYLE_ID,
} from './styles';
import type { OwnProps, SelectOption } from './types';

type RawValue = string | number;
type LabeledValue = { value: RawValue; label?: ReactNode };

function isLabeledValue(value: unknown): value is LabeledValue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'value' in value &&
    (typeof (value as LabeledValue).value === 'string' ||
      typeof (value as LabeledValue).value === 'number')
  );
}

function readRawValue(value: unknown): RawValue | undefined {
  if (typeof value === 'string' || typeof value === 'number') {
    return value;
  }
  if (isLabeledValue(value)) {
    return value.value;
  }
  return undefined;
}

function toArray(value: OwnProps['value']): RawValue[] {
  if (value === undefined || value === null) {
    return [];
  }
  const list = Array.isArray(value) ? value : [value];
  return list
    .map((item) => readRawValue(item))
    .filter((item): item is RawValue => item !== undefined);
}

function readLocaleText(localeText: ReactNode | undefined, fallback: string): ReactNode {
  return localeText ?? fallback;
}

function findOption(options: SelectOption[], value: RawValue): SelectOption | undefined {
  return options.find((option) => option.value === value);
}

function toCommitValue(
  raw: RawValue | RawValue[] | undefined,
  options: SelectOption[],
  labelInValue: boolean | undefined,
  multiple: boolean,
): OwnProps['value'] {
  if (raw === undefined) {
    return multiple ? [] : undefined;
  }
  if (!labelInValue) {
    return raw as OwnProps['value'];
  }
  if (multiple) {
    return (raw as RawValue[]).map((value) => {
      const option = findOption(options, value);
      return { value, label: option?.label ?? String(value) };
    }) as OwnProps['value'];
  }
  const value = raw as RawValue;
  const option = findOption(options, value);
  return { value, label: option?.label ?? String(value) } as OwnProps['value'];
}

/** H5 选择器：底部抽屉 + 选项列表。搜索只过滤当前选项。 */
export const MobileSelect: FC<OwnProps> = (props) => {
  const { locale, renderEmpty } = useContext(ConfigProvider.ConfigContext);
  const { token } = theme.useToken();
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState(props.defaultValue);
  const [draft, setDraft] = useState<RawValue | RawValue[] | undefined>(() => {
    const initial = props.value ?? props.defaultValue;
    return props.mode === 'multiple' || props.mode === 'tags'
      ? toArray(initial)
      : readRawValue(initial);
  });
  const [keyword, setKeyword] = useState('');
  const [createdTags, setCreatedTags] = useState<SelectOption[]>([]);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const multiple = props.mode === 'multiple' || props.mode === 'tags';
  const options = useMemo(
    () => flattenOptions(props.options, props.fieldNames),
    [props.fieldNames, props.options],
  );
  const mergedOptions = useMemo(() => {
    const known = new Set(options.map((option) => option.value));
    return [...options, ...createdTags.filter((option) => !known.has(option.value))];
  }, [createdTags, options]);
  const { mobileDrawer, ...selectProps } = props;
  const title = mobileDrawer?.title ?? props.placeholder;
  const okText = mobileDrawer?.okText;
  const cancelText = mobileDrawer?.cancelText;
  const maxHeight = mobileDrawer?.maxHeight;
  const visibleOptions = useMemo(
    () => filterOptions(mergedOptions, keyword),
    [keyword, mergedOptions],
  );
  const tokenStyle = useMemo(() => createAdaptiveSelectTokenStyle(token), [token]);
  const emptyText =
    props.notFoundContent !== undefined
      ? props.notFoundContent
      : (renderEmpty?.('Select') ??
        readLocaleText(locale?.Empty?.description, '暂无数据'));
  const tagKeyword = keyword.trim();
  const canCreateTag =
    props.mode === 'tags' &&
    tagKeyword.length > 0 &&
    !mergedOptions.some(
      (option) =>
        option.value === tagKeyword || option.searchText === tagKeyword.toLowerCase(),
    );

  useEffect(() => {
    ensureAdaptiveSelectStyles();
  }, []);

  const close = () => {
    setOpen(false);
    setKeyword('');
    props.onOpenChange?.(false);
  };

  const commit = (nextRaw: RawValue | RawValue[] | undefined) => {
    const nextValue = toCommitValue(nextRaw, mergedOptions, props.labelInValue, multiple);
    if (props.value === undefined) {
      setInnerValue(nextValue);
    }
    const selected = multiple
      ? mergedOptions.filter((option) => toArray(nextValue).includes(option.value))
      : mergedOptions.find((option) => option.value === readRawValue(nextValue));
    props.onChange?.(nextValue as never, selected as never);
    close();
  };

  const toggleValue = (value: RawValue) => {
    if (!multiple) {
      setDraft(value);
      return;
    }
    const current = Array.isArray(draft) ? draft : toArray(draft as OwnProps['value']);
    if (current.includes(value)) {
      setDraft(current.filter((item) => item !== value));
      return;
    }
    if (props.maxCount != null && current.length >= props.maxCount) {
      return;
    }
    setDraft([...current, value]);
  };

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptiveSelectCss} />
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
            setDraft(multiple ? toArray(mergedValue) : readRawValue(mergedValue));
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
        styles={{ body: tokenStyle }}
        maxHeight={maxHeight}
        onClose={close}
        onOk={() => {
          commit(draft);
        }}
      >
        {props.showSearch || props.mode === 'tags' ? (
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
        {canCreateTag ? (
          <button
            type="button"
            className="antd-ui-adaptive-select-list-item"
            onClick={() => {
              const next: SelectOption = {
                value: tagKeyword,
                label: tagKeyword,
                searchText: tagKeyword.toLowerCase(),
              };
              setCreatedTags((current) =>
                current.some((option) => option.value === tagKeyword)
                  ? current
                  : [...current, next],
              );
              toggleValue(tagKeyword);
              setKeyword('');
            }}
          >
            <span className="antd-ui-adaptive-select-list-item-content">
              {tagKeyword}
            </span>
          </button>
        ) : null}
        {visibleOptions.length ? (
          <OptionList
            options={visibleOptions}
            multiple={multiple}
            value={draft}
            selectedIcon={
              typeof props.menuItemSelectedIcon === 'function'
                ? undefined
                : props.menuItemSelectedIcon
            }
            onToggle={toggleValue}
          />
        ) : canCreateTag ? null : (
          <div className="antd-ui-adaptive-select-empty">{emptyText}</div>
        )}
      </AdaptiveSelectOverlay>
    </>
  );
};
