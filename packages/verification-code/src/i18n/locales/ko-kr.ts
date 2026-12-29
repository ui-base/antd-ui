import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** ko-kr */
export default I18n.satisfies(zh).define({
  send: '인증번호 받기',
  resend: '재전송',
  countdown: '{{seconds}}초 후 재전송',
});
