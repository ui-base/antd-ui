import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hi-in */
export default I18n.satisfies(zh).define({
  required: '${label} अपलोड करें',
  minCount: 'कम से कम {{min}} चित्र अपलोड करें',
  maxCount: 'अधिकतम {{max}} चित्र अपलोड किए जा सकते हैं',
});
