import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** ru-ru */
export default I18n.satisfies(zh).define({
  send: 'Отправить код',
  resend: 'Отправить снова',
  countdown: 'Отправить снова через {{seconds}} с',
});
