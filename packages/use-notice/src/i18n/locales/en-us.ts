import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** 英语 */
export const en = I18n.satisfies(zh).define({
  ok: 'OK',
  cancel: 'Cancel',
  iSee: 'Got it',
});
