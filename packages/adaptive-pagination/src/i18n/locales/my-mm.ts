import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** my-mm */
export default I18n.satisfies(zh).define({
  prev: 'ယခင်',
  next: 'နောက်',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / စာမျက်နှာ',
  jump: 'သွားရန်',
  jumpConfirm: 'သေချာပြီ',
  sizeChanger: 'စာမျက်နှာအလိုက်',
});
