import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ar-eg */
export default I18n.satisfies(zh).define({
  required: 'يرجى رفع ${label}',
  minCount: 'يرجى رفع {{min}} صور على الأقل',
  maxCount: 'يمكنك رفع {{max}} صور كحد أقصى',
});
