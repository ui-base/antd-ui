/** 语言包文件名：小写、数字、连字符，禁止路径片段 */
const LOCALE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }
  return typeof error.code === 'string' ? error.code : undefined;
}

function readErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return '';
}

/** 动态 import 找不到模块时视为缺语言包。浏览器与 Vitest 的报错文案一并覆盖。 */
export function isMissingLocaleModule(error: unknown): boolean {
  const code = readErrorCode(error);
  if (code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND') {
    return true;
  }

  const message = readErrorMessage(error);
  return (
    message.includes('Cannot find module') ||
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Failed to load url') ||
    message.includes('Unknown variable dynamic import')
  );
}

async function importLocale<T>(url: URL): Promise<{ default: T }> {
  return (await import(/* @vite-ignore */ url.href)) as { default: T };
}

/**
 * 按调用方 `import.meta.url` 加载语言包。
 * 先找同级 `locales/`（`dist/index.js`、源码 `src/i18n/index.ts`），
 * 再找上一级。发布产物读 `.js`，开发与测试在 `.js` 不存在时回退 `.ts`。
 */
export async function loadI18nLocale<T>(
  from: string | URL,
  file: string,
): Promise<{ default: T }> {
  if (!LOCALE_FILE.test(file)) {
    throw new TypeError(`非法的语言包文件名：${file}`);
  }

  const fromUrl = from instanceof URL ? from.href : from;
  const candidates = [
    new URL(`./locales/${file}.js`, fromUrl),
    new URL(`./locales/${file}.ts`, fromUrl),
    new URL(`../locales/${file}.js`, fromUrl),
    new URL(`../locales/${file}.ts`, fromUrl),
  ];

  let missing: unknown;
  for (const candidate of candidates) {
    try {
      return await importLocale<T>(candidate);
    } catch (error) {
      if (!isMissingLocaleModule(error)) throw error;
      missing = error;
    }
  }
  throw missing;
}
