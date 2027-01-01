import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** sr-rs */
export default I18n.satisfies(zh).define({
  prev: 'Претходна',
  next: 'Следећа',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / страна',
  jump: 'Idi na',
  jumpConfirm: 'Потврди',
  sizeChanger: 'По страни',
});
