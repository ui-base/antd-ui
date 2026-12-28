import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ko-kr */
export default I18n.satisfies(zh).define({
  required: '${label}을(를) 업로드하세요',
  minCount: '이미지를 {{min}}장 이상 업로드하세요',
  maxCount: '이미지는 최대 {{max}}장까지 업로드할 수 있습니다',
});
