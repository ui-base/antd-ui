import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** en-us */
export default I18n.satisfies(zh).define({
  prev: 'Previous',
  next: 'Next',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / page',
  jump: 'Go to',
  jumpConfirm: 'confirm',
  sizeChanger: 'Items per page',
});
