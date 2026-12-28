import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** nl-nl */
export default I18n.satisfies(zh).define({
  required: 'Upload ${label}',
  minCount: 'Upload minstens {{min}} afbeeldingen',
  maxCount: 'Je kunt maximaal {{max}} afbeeldingen uploaden',
});
