import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** zh-tw */
export default I18n.satisfies(zh).define({
  send: '取得驗證碼',
  resend: '重新取得',
  countdown: '{{seconds}} 秒後重新取得',
});
