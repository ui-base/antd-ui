import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ne-np */
export default I18n.satisfies(zh).define({
  required: '${label} अपलोड गर्नुहोस्',
  minCount: 'कम्तीमा {{min}} वटा तस्बिर अपलोड गर्नुहोस्',
  maxCount: 'बढीमा {{max}} वटा तस्बिर अपलोड गर्न सकिन्छ',
});
