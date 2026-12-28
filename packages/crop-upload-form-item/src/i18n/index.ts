import { createI18n, loadI18nLocale } from '@antd-ui/config-provider';
import { en } from './locales/en-us.ts';
import { zh } from './locales/zh-cn.ts';

/** crop-upload-form-item 内置文案。中英同步，其余语言按文件懒加载。 */
export const i18n = createI18n({
  zh,
  en,
  load: (file) => loadI18nLocale(import.meta.url, file),
});
