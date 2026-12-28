import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** kmr-iq */
export default I18n.satisfies(zh).define({
  required: '${label} bar bike',
  minCount: 'Herî kêm {{min}} wêneyan bar bike',
  maxCount: 'Tu dikarî herî zêde {{max}} wêneyan bar bikî',
});
