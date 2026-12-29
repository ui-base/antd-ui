import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** 各包 `src/i18n/index.ts` 里约定的语言包加载写法。 */
const LOAD_CALL = /loadI18nLocale\(\s*import\.meta\.url\s*,/g;

/** 同步打进主包的语言，不参与懒加载。 */
const BUNDLED_LOCALES = new Set(['zh-cn', 'en-us']);

/** 列出目录下需要懒加载的语言包文件名（不含后缀）。 */
export function listLazyLocales(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.ts'))
    .map((name) => name.slice(0, -'.ts'.length))
    .filter((file) => !BUNDLED_LOCALES.has(file))
    .sort();
}

/**
 * 把 `loadI18nLocale(import.meta.url, file)` 里的地址换成逐个写明路径的 `import()` 表。
 * 打包工具只能识别字面量路径，展开后才能把语言包拆进产物。
 * 没有匹配时返回 `undefined`。
 */
export function expandI18nLocales(
  code: string,
  files: string[],
  prefix: string,
  extension: 'ts' | 'js',
): string | undefined {
  if (!code.includes('loadI18nLocale(')) return undefined;
  const entries = files.map(
    (file) => `"${file}": () => import("${prefix}${file}.${extension}")`,
  );
  const expanded = code.replace(LOAD_CALL, `loadI18nLocale({ ${entries.join(', ')} },`);
  return expanded === code ? undefined : expanded;
}

/** 供 Vite / Vitest 使用，在源码阶段展开语言包加载。 */
export function i18nLocalesPlugin() {
  return {
    name: 'antd-ui:i18n-locales',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      const file = id.split('?')[0] ?? id;
      if (!/[\\/]src[\\/]i18n[\\/]index\.ts$/.test(file)) return null;
      const dir = join(dirname(file), 'locales');
      if (!existsSync(dir)) return null;
      const expanded = expandI18nLocales(code, listLazyLocales(dir), './locales/', 'ts');
      return expanded === undefined ? null : { code: expanded, map: null };
    },
  };
}
