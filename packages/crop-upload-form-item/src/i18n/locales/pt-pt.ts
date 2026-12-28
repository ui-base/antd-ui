import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pt-pt */
export default I18n.satisfies(zh).define({
  required: 'Carregue ${label}',
  minCount: 'Carregue pelo menos {{min}} imagens',
  maxCount: 'Pode carregar no máximo {{max}} imagens',
});
