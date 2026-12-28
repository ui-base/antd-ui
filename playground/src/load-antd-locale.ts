import type { I18nLanguage } from '@antd-ui/config-provider';
import type { ConfigProviderProps } from 'antd';

type Locale = NonNullable<ConfigProviderProps['locale']>;

const localeModules = import.meta.glob<{ default: Locale }>(
  '../../node_modules/antd/es/locale/*_*.js',
);

/** 规范语言码 → antd locale 文件名。`be-BY` / `tk-TM` 对应 antd 的 `by_BY` / `tk_TK`。 */
function toAntdLocaleFile(language: I18nLanguage): string {
  if (language === 'be-BY') return 'by_BY';
  if (language === 'tk-TM') return 'tk_TK';
  return language.replace('-', '_');
}

/** 按规范语言码动态加载 antd locale。 */
export async function loadAntdLocale(language: I18nLanguage): Promise<Locale> {
  const file = toAntdLocaleFile(language);
  const load = localeModules[`../../node_modules/antd/es/locale/${file}.js`];
  if (!load) {
    throw new Error(`找不到 antd locale：${file}`);
  }
  return (await load()).default;
}
