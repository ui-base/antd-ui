import { createI18n } from '@antd-ui/config-provider';
import type zh from './locales/zh-cn';

const modules = import.meta.glob<typeof zh>('./locales/*.ts', {
  eager: true,
  import: 'default',
});

const locales = Object.fromEntries(
  Object.entries(modules).map(([path, pack]) => {
    const file = path.slice(path.lastIndexOf('/') + 1).replace(/\.ts$/, '');
    return [file, pack];
  }),
);

/** crop-upload-form-item 内置文案。 */
export const i18n = createI18n({ locales });
