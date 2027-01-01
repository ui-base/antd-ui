import { useTranslate } from '@antd-ui/config-provider';
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button, ConfigProvider as AntdConfigProvider } from 'antd';
import { useContext, useEffect, useState } from 'react';
import type { ChangeEvent, FC, FocusEvent, KeyboardEvent, ReactNode } from 'react';
import { i18n } from './i18n/index';
import { parseJumpInput, resolvePageSizeOptions, resolveShowQuickJumper } from './page';
import type { OwnProps } from './types';

type MobilePaginationProps = {
  current: number;
  pageSize: number;
  total: number;
  pageCount: number;
  disabled: boolean;
  showTotal: OwnProps['showTotal'];
  showSizeChanger: boolean;
  showQuickJumper: OwnProps['showQuickJumper'];
  pageSizeOptions: OwnProps['pageSizeOptions'];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

function resolveGoButton(
  showQuickJumper: OwnProps['showQuickJumper'],
): boolean | ReactNode | undefined {
  if (!showQuickJumper || showQuickJumper === true) {
    return undefined;
  }
  return showQuickJumper.goButton;
}

/** 手机分页条：左右箭头、当前页，必要时再改每页条数。箭头长按可看上一页、下一页。 */
export const MobilePagination: FC<MobilePaginationProps> = (props) => {
  const translate = useTranslate(i18n);
  const { direction } = useContext(AntdConfigProvider.ConfigContext);
  const rtl = direction === 'rtl';
  const PrevIcon = rtl ? RightOutlined : LeftOutlined;
  const NextIcon = rtl ? LeftOutlined : RightOutlined;
  const rangeStart = props.total === 0 ? 0 : (props.current - 1) * props.pageSize + 1;
  const rangeEnd = Math.min(props.total, props.current * props.pageSize);
  const totalNode = props.showTotal
    ? props.showTotal(props.total, [rangeStart, rangeEnd])
    : null;
  const sizeOptions = resolvePageSizeOptions(props.pageSizeOptions, props.pageSize).map(
    (size) => ({
      value: size,
      label: translate('pageSize', { size }),
    }),
  );
  const jumper = resolveShowQuickJumper(props.showQuickJumper, props.pageCount);
  const goButton = jumper ? resolveGoButton(props.showQuickJumper) : undefined;
  const [inputValue, setInputValue] = useState(String(props.current));

  useEffect(() => {
    setInputValue(String(props.current));
  }, [props.current]);

  function jumpToInput() {
    if (props.disabled || inputValue === '') {
      setInputValue(String(props.current));
      return;
    }
    const page = Number(inputValue);
    if (!Number.isInteger(page) || page === props.current) {
      setInputValue(String(props.current));
      return;
    }
    props.onPageChange(page);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const next = parseJumpInput(event.target.value, props.pageCount);
    if (next !== null) {
      setInputValue(next);
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
    }
  }

  function handleInputKeyUp(event: KeyboardEvent<HTMLInputElement>) {
    const next = parseJumpInput(event.currentTarget.value, props.pageCount);
    if (next === null) {
      return;
    }
    if (next !== inputValue) {
      setInputValue(next);
    }
    if (event.key === 'Enter') {
      if (next === '') {
        setInputValue(String(props.current));
        return;
      }
      const page = Number(next);
      if (page !== props.current) {
        props.onPageChange(page);
      }
      return;
    }
    if (event.key === 'ArrowUp' && props.current > 1) {
      props.onPageChange(props.current - 1);
    }
    if (event.key === 'ArrowDown' && props.current < props.pageCount) {
      props.onPageChange(props.current + 1);
    }
  }

  function handleInputBlur(_event: FocusEvent<HTMLInputElement>) {
    jumpToInput();
  }

  const pageNode = jumper ? (
    <>
      <input
        type="text"
        inputMode="numeric"
        aria-label={translate('jump')}
        value={inputValue}
        disabled={props.disabled}
        size={3}
        onChange={handleInputChange}
        onKeyDown={handleInputKeyDown}
        onKeyUp={handleInputKeyUp}
        onBlur={handleInputBlur}
      />
      <span className="antd-ui-adaptive-pagination-mobile-slash">/</span>
      {props.pageCount}
    </>
  ) : (
    translate('page', { current: props.current, pages: props.pageCount })
  );

  return (
    <>
      <span className="antd-ui-adaptive-pagination-mobile-total">{totalNode}</span>
      <div className="antd-ui-adaptive-pagination-mobile-pager">
        <AdaptiveTooltip title={translate('prev')} mobile="longpress">
          {/* 禁用按钮不派发指针事件，外包一层才能在 H5 长按出提示。 */}
          <span className="antd-ui-adaptive-pagination-mobile-btn">
            <Button
              aria-label={translate('prev')}
              disabled={props.disabled || props.current <= 1}
              icon={<PrevIcon aria-hidden />}
              onClick={() => props.onPageChange(props.current - 1)}
            />
          </span>
        </AdaptiveTooltip>
        <span className="antd-ui-adaptive-pagination-mobile-page">{pageNode}</span>
        {goButton ? (
          <span
            className="antd-ui-adaptive-pagination-mobile-go"
            onClick={jumpToInput}
            onKeyUp={(event) => {
              if (event.key === 'Enter') {
                jumpToInput();
              }
            }}
          >
            {goButton === true ? (
              <Button disabled={props.disabled}>{translate('jumpConfirm')}</Button>
            ) : (
              goButton
            )}
          </span>
        ) : null}
        <AdaptiveTooltip title={translate('next')} mobile="longpress">
          {/* 禁用按钮不派发指针事件，外包一层才能在 H5 长按出提示。 */}
          <span className="antd-ui-adaptive-pagination-mobile-btn">
            <Button
              aria-label={translate('next')}
              disabled={props.disabled || props.current >= props.pageCount}
              icon={<NextIcon aria-hidden />}
              onClick={() => props.onPageChange(props.current + 1)}
            />
          </span>
        </AdaptiveTooltip>
      </div>
      <div className="antd-ui-adaptive-pagination-mobile-size">
        {props.showSizeChanger ? (
          <AdaptiveSelect
            disabled={props.disabled}
            value={props.pageSize}
            options={sizeOptions}
            popupMatchSelectWidth={false}
            mobileDrawer={{ title: translate('sizeChanger') }}
            onChange={(value) => {
              if (typeof value === 'number') {
                props.onPageSizeChange(value);
              }
            }}
          />
        ) : null}
      </div>
    </>
  );
};
