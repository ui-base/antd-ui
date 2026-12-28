import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pt-br */
export default I18n.satisfies(zh).define({
  required: 'Envie ${label}',
  minCount: 'Envie pelo menos {{min}} imagens',
  maxCount: 'Você pode enviar no máximo {{max}} imagens',
});
