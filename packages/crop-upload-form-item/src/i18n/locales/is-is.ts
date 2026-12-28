import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** is-is */
export default I18n.satisfies(zh).define({
  required: 'Hladdu upp ${label}',
  minCount: 'Hladdu upp að minnsta kosti {{min}} myndum',
  maxCount: 'Þú getur hlaðið upp að hámarki {{max}} myndum',
});
