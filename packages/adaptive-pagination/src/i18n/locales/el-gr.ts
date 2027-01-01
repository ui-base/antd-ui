import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** el-gr */
export default I18n.satisfies(zh).define({
  prev: 'Προηγούμενη',
  next: 'Επόμενη',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / σελίδα',
  jump: 'Μετάβαση',
  jumpConfirm: 'επιβεβαιώνω',
  sizeChanger: 'Ανά σελίδα',
});
