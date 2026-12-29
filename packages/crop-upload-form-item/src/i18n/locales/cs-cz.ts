import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** cs-cz */
export default I18n.satisfies(zh).define({
  required: 'Nahrajte ${label}',
  minCount: 'Nahrajte alespoň {{min}} obrázky',
  maxCount: 'Můžete nahrát nejvýše {{max}} obrázků',
});
