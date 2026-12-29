import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** ja-jp */
export default I18n.satisfies(zh).define({
  send: 'コードを送信',
  resend: '再送信',
  countdown: '{{seconds}}秒後に再送信',
});
