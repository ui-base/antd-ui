import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** de-de */
export default I18n.satisfies(zh).define({
  required: 'Bitte ${label} hochladen',
  minCount: 'Bitte mindestens {{min}} Bilder hochladen',
  maxCount: 'Es können höchstens {{max}} Bilder hochgeladen werden',
});
