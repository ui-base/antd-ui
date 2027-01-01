import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** id-id */
export default I18n.satisfies(zh).define({
  prev: 'Sebelumnya',
  next: 'Berikutnya',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / halaman',
  jump: 'Menuju',
  jumpConfirm: 'konfirmasi',
  sizeChanger: 'Per halaman',
});
