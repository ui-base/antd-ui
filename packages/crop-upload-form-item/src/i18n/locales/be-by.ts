import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** be-by */
export default I18n.satisfies(zh).define({
  required: 'Загрузіце ${label}',
  minCount: 'Загрузіце не менш за {{min}} выявы',
  maxCount: 'Можна загрузіць не больш за {{max}} выявы',
});
