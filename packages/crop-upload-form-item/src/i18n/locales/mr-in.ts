import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mr-in */
export default I18n.satisfies(zh).define({
  required: '${label} अपलोड करा',
  minCount: 'किमान {{min}} प्रतिमा अपलोड करा',
  maxCount: 'जास्तीत जास्त {{max}} प्रतिमा अपलोड करता येतील',
});
