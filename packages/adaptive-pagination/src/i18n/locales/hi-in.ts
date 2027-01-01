import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** hi-in */
export default I18n.satisfies(zh).define({
  prev: 'पिछला',
  next: 'अगला',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / पृष्ठ',
  jump: 'इस पर चलें',
  jumpConfirm: 'पुष्टि करें',
  sizeChanger: 'प्रति पृष्ठ',
});
