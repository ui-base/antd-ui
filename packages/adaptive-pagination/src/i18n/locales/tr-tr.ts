import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** tr-tr */
export default I18n.satisfies(zh).define({
  prev: 'Önceki',
  next: 'Sonraki',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / sayfa',
  jump: 'Git',
  jumpConfirm: 'onayla',
  sizeChanger: 'Sayfa boyutu',
});
