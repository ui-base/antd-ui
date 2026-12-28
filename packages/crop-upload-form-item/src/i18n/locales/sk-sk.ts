import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sk-sk */
export default I18n.satisfies(zh).define({
  required: 'Nahrajte ${label}',
  minCount: 'Nahrajte aspoň {{min}} obrázky',
  maxCount: 'Môžete nahrať najviac {{max}} obrázkov',
});
