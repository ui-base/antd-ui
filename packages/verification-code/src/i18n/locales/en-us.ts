import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** 英语 */
export default I18n.satisfies(zh).define({
  send: 'Send code',
  resend: 'Resend',
  countdown: 'Resend in {{seconds}}s',
});
