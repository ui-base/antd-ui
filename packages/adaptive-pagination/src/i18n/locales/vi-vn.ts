import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** vi-vn */
export default I18n.satisfies(zh).define({
  prev: 'Trước',
  next: 'Sau',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / trang',
  jump: 'Đến',
  jumpConfirm: 'xác nhận',
  sizeChanger: 'Mỗi trang',
});
