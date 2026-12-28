import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** tr-tr */
export default I18n.satisfies(zh).define({
  required: 'Lütfen ${label} yükleyin',
  minCount: 'En az {{min}} görsel yükleyin',
  maxCount: 'En fazla {{max}} görsel yükleyebilirsiniz',
});
