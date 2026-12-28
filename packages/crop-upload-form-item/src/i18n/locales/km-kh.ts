import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** km-kh */
export default I18n.satisfies(zh).define({
  required: 'សូមផ្ទុកឡើង${label}',
  minCount: 'សូមផ្ទុកឡើងយ៉ាងហោចណាស់ {{min}} រូបភាព',
  maxCount: 'អ្នកអាចផ្ទុកឡើងបានច្រើនបំផុត {{max}} រូបភាព',
});
