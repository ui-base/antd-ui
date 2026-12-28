import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** es-es */
export default I18n.satisfies(zh).define({
  required: 'Sube ${label}',
  minCount: 'Sube al menos {{min}} imágenes',
  maxCount: 'Puedes subir como máximo {{max}} imágenes',
});
