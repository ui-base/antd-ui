import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ta-in */
export default I18n.satisfies(zh).define({
  required: '${label} பதிவேற்றவும்',
  minCount: 'குறைந்தது {{min}} படங்களைப் பதிவேற்றவும்',
  maxCount: 'அதிகபட்சம் {{max}} படங்களைப் பதிவேற்றலாம்',
});
