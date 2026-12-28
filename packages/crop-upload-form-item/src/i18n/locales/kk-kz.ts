import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** kk-kz */
export default I18n.satisfies(zh).define({
  required: '${label} жүктеңіз',
  minCount: 'Кемінде {{min}} сурет жүктеңіз',
  maxCount: 'Ең көбі {{max}} сурет жүктеуге болады',
});
