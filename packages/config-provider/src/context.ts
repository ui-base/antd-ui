import { createContext } from 'react';
import type { ConfigContextValue } from './types.ts';

/** 全局配置上下文。未包裹 Provider 时为 `null`。 */
export const ConfigContext = createContext<ConfigContextValue | null>(null);
