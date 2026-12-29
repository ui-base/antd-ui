import { isI18nLocaleFile } from './languages';

/** 语言包文件名：小写、数字、连字符，禁止路径片段 */
const LOCALE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 源码模块读 `.ts`，发布产物读 `.js`。 */
const SOURCE_MODULE = /\.(?:[cm]?ts|tsx)$/i;

function localeModuleExtension(from: URL): 'ts' | 'js' {
  return SOURCE_MODULE.test(from.pathname) ? 'ts' : 'js';
}

/** 语言包文件名 → 加载函数。构建时由工具生成，每项都是字面量路径的 `import()`。 */
export type I18nLocaleLoaders<T> = Record<string, () => Promise<{ default: T }>>;

/**
 * 按调用方 `import.meta.url` 或构建时生成的加载表加载已知语言包。
 * 文件名必须落在闭集内；传地址时，源码读同级 `locales/${file}.ts`，发布产物读 `locales/${file}.js`。
 */
export async function loadI18nLocale<T>(
  from: string | URL | I18nLocaleLoaders<T>,
  file: string,
): Promise<{ default: T }> {
  if (!LOCALE_FILE.test(file)) {
    throw new TypeError(`非法的语言包文件名：${file}`);
  }
  if (!isI18nLocaleFile(file)) {
    throw new TypeError(`未知的语言包：${file}`);
  }

  // 用 href 区分 URL，避免跨运行环境时 instanceof 判断失效。
  if (typeof from !== 'string' && typeof from['href'] !== 'string') {
    const load = (from as I18nLocaleLoaders<T>)[file];
    if (!load) {
      throw new TypeError(`缺少语言包：${file}`);
    }
    return load();
  }

  const fromUrl = from instanceof URL ? from : new URL(String(from));
  const url = new URL(`./locales/${file}.${localeModuleExtension(fromUrl)}`, fromUrl);
  return (await import(/* @vite-ignore */ url.href)) as { default: T };
}
