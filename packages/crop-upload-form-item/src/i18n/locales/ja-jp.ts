import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ja-jp */
export default I18n.satisfies(zh).define({
  required: '${label}をアップロードしてください',
  minCount: '画像を {{min}} 枚以上アップロードしてください',
  maxCount: '画像は最大 {{max}} 枚までアップロードできます',
});
