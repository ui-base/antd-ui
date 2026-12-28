import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** it-it */
export default I18n.satisfies(zh).define({
  required: 'Carica ${label}',
  minCount: 'Carica almeno {{min}} immagini',
  maxCount: 'Puoi caricare al massimo {{max}} immagini',
});
