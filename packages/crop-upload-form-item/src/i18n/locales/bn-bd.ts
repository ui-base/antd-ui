import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** bn-bd */
export default I18n.satisfies(zh).define({
  required: '${label} আপলোড করুন',
  minCount: 'কমপক্ষে {{min}}টি ছবি আপলোড করুন',
  maxCount: 'সর্বোচ্চ {{max}}টি ছবি আপলোড করা যাবে',
});
