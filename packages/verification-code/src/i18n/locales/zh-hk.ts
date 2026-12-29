import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** zh-hk */
export default I18n.satisfies(zh).define({
  send: '獲取驗證碼',
  resend: '重新獲取',
  countdown: '{{seconds}} 秒後重新獲取',
});
