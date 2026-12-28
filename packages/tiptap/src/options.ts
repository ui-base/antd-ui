import type { TiptapSelectOption } from './types.ts';

type Translate = (key: string) => string;

/** 标题下拉选项。 */
export function createHeadingOptions(translate: Translate): TiptapSelectOption[] {
  return [
    { value: '', label: translate('headingBody') },
    { value: '1', label: 'H1' },
    { value: '2', label: 'H2' },
    { value: '3', label: 'H3' },
    { value: '4', label: 'H4' },
    { value: '5', label: 'H5' },
    { value: '6', label: 'H6' },
  ];
}

/** 中文字体选项。 */
export function createZhFontFamilyOptions(translate: Translate): TiptapSelectOption[] {
  return [
    { value: '', label: translate('fontDefault') },
    {
      value: '"Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", sans-serif',
      label: translate('fontYahei'),
    },
    {
      value: 'SimSun, "Songti SC", "Noto Serif SC", STSong, serif',
      label: translate('fontSong'),
    },
    {
      value: '"PingFang SC", "Microsoft YaHei", sans-serif',
      label: translate('fontPingfang'),
    },
    { value: 'KaiTi, "Kaiti SC", "STKaiti", serif', label: translate('fontKai') },
    {
      value: 'FangSong, "STFangsong", "FangSong_GB2312", serif',
      label: translate('fontFangsong'),
    },
    {
      value: '"Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif',
      label: translate('fontNotoSans'),
    },
    {
      value: '"Noto Serif SC", "Source Han Serif SC", SimSun, serif',
      label: translate('fontNotoSerif'),
    },
    {
      value: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
      label: translate('fontMono'),
    },
    {
      value: 'Georgia, "Times New Roman", Times, serif',
      label: translate('fontGeorgia'),
    },
    { value: 'Arial, Helvetica, sans-serif', label: translate('fontArial') },
  ];
}

/** 西文字体选项。 */
export function createEnFontFamilyOptions(translate: Translate): TiptapSelectOption[] {
  return [
    { value: '', label: translate('fontDefault') },
    { value: 'Arial, Helvetica, sans-serif', label: translate('fontArial') },
    {
      value: 'Georgia, "Times New Roman", Times, serif',
      label: translate('fontGeorgia'),
    },
    {
      value: '"Segoe UI", Roboto, "Helvetica Neue", sans-serif',
      label: translate('fontSans'),
    },
    { value: '"Times New Roman", Times, serif', label: translate('fontTimes') },
    {
      value: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
      label: translate('fontMono'),
    },
    { value: '"Courier New", Courier, monospace', label: translate('fontCourier') },
    { value: 'Verdana, Geneva, sans-serif', label: translate('fontVerdana') },
    { value: 'Tahoma, Geneva, sans-serif', label: translate('fontTahoma') },
    { value: '"Trebuchet MS", Helvetica, sans-serif', label: translate('fontTrebuchet') },
  ];
}

/** 字号选项。 */
export function createFontSizeOptions(translate: Translate): TiptapSelectOption[] {
  return [
    { value: '', label: translate('fontSizeDefault') },
    { value: '12px', label: '12px' },
    { value: '14px', label: '14px' },
    { value: '16px', label: '16px' },
    { value: '18px', label: '18px' },
    { value: '20px', label: '20px' },
    { value: '24px', label: '24px' },
    { value: '28px', label: '28px' },
    { value: '32px', label: '32px' },
    { value: '36px', label: '36px' },
  ];
}

/** 行高选项。 */
export function createLineHeightOptions(translate: Translate): TiptapSelectOption[] {
  return [
    { value: '', label: translate('lineHeightDefault') },
    { value: '1', label: '1' },
    { value: '1.15', label: '1.15' },
    { value: '1.25', label: '1.25' },
    { value: '1.5', label: '1.5' },
    { value: '1.75', label: '1.75' },
    { value: '2', label: '2' },
    { value: '2.5', label: '2.5' },
  ];
}

/** 把尺寸值写成 CSS。 */
export function toCssSize(value: number | string | undefined, fallback: string): string {
  if (value == null) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}
