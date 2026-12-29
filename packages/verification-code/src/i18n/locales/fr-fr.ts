import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** fr-fr */
export default I18n.satisfies(zh).define({
  send: 'Envoyer le code',
  resend: 'Renvoyer',
  countdown: 'Renvoyer dans {{seconds}} s',
});
