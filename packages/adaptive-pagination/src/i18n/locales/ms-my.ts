import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** ms-my */
export default I18n.satisfies(zh).define({
  prev: 'Sebelumnya',
  next: 'Seterusnya',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / halaman',
  jump: 'Lompat ke',
  jumpConfirm: 'Sahkan',
  sizeChanger: 'Setiap halaman',
});
