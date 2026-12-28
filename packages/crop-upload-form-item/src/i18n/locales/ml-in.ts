import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ml-in */
export default I18n.satisfies(zh).define({
  required: '${label} അപ്‌ലോഡ് ചെയ്യുക',
  minCount: 'കുറഞ്ഞത് {{min}} ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക',
  maxCount: 'പരമാവധി {{max}} ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യാം',
});
