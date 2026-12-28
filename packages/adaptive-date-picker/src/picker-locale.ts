import { ConfigProvider } from 'antd';
import dayjs from 'dayjs';
import { useContext } from 'react';
import './dayjs-setup.ts';

export type PickerLocaleText = {
  locale: string;
  today: string;
  now: string;
  yearFormat: string;
  monthBeforeYear: boolean;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousDecade: string;
  nextDecade: string;
  monthSelect: string;
  yearSelect: string;
  hourSelect: string;
  minuteSelect: string;
  secondSelect: string;
  meridiemSelect: string;
  rangeStart: string;
  rangeEnd: string;
  timeRangeStart: string;
  timeRangeEnd: string;
};

/** 读取 antd DatePicker 语言包，缺省回退中文。 */
export function usePickerLocale(): PickerLocaleText {
  const { locale } = useContext(ConfigProvider.ConfigContext);
  const lang = locale?.DatePicker?.lang;
  const timeLang = locale?.TimePicker;
  return {
    locale: (lang?.locale ?? 'zh_CN').replace('_', '-'),
    today: lang?.today ?? '今天',
    now: lang?.now ?? '此刻',
    yearFormat: lang?.yearFormat ?? 'YYYY',
    monthBeforeYear: lang?.monthBeforeYear ?? true,
    previousMonth: lang?.previousMonth ?? '上个月',
    nextMonth: lang?.nextMonth ?? '下个月',
    previousYear: lang?.previousYear ?? '上一年',
    nextYear: lang?.nextYear ?? '下一年',
    previousDecade: lang?.previousDecade ?? '上一年代',
    nextDecade: lang?.nextDecade ?? '下一年代',
    monthSelect: lang?.monthSelect ?? '选择月份',
    yearSelect: lang?.yearSelect ?? '选择年份',
    hourSelect: lang?.hourSelect ?? '选择时',
    minuteSelect: lang?.minuteSelect ?? '选择分',
    secondSelect: lang?.secondSelect ?? '选择秒',
    meridiemSelect: lang?.meridiemSelect ?? '选择上午/下午',
    rangeStart: lang?.rangePlaceholder?.[0] ?? '开始日期',
    rangeEnd: lang?.rangePlaceholder?.[1] ?? '结束日期',
    timeRangeStart: timeLang?.['rangePlaceholder']?.[0] ?? '开始时间',
    timeRangeEnd: timeLang?.['rangePlaceholder']?.[1] ?? '结束时间',
  };
}

export function formatYear(value: dayjs.Dayjs, yearFormat: string): string {
  return value.format(yearFormat);
}

export function formatMonth(value: dayjs.Dayjs, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'short' }).format(value.toDate());
}

export function formatMonthTitle(
  value: dayjs.Dayjs,
  locale: PickerLocaleText,
): { year: string; month: string } {
  return {
    year: formatYear(value, locale.yearFormat),
    month: formatMonth(value, locale.locale),
  };
}
