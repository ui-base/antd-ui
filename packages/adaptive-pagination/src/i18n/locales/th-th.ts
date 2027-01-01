import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** th-th */
export default I18n.satisfies(zh).define({
  prev: 'ก่อนหน้า',
  next: 'ถัดไป',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / หน้า',
  jump: 'ไปยัง',
  jumpConfirm: 'ยืนยัน',
  sizeChanger: 'ต่อหน้า',
});
