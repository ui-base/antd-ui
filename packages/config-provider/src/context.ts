import { createContext } from 'react';
import type { ConfigContextValue } from './types.ts';

/** 全局配置上下文。未包裹 Provider 时为 `null`。 */
export const ConfigContext = createContext<ConfigContextValue | null>(null);

/**
 * 语言包版本。异步语言包就绪后递增，供 `useTranslate` 重新取词。
 * 未包裹 Provider 时为 `0`。
 */
export const PackVersionContext = createContext(0);
