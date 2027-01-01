import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** zh-tw */
export default I18n.satisfies(zh).define({
  prev: '上一頁',
  next: '下一頁',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} 條/頁',
  jump: '跳至',
  jumpConfirm: '確定',
  sizeChanger: '每頁條數',
});
