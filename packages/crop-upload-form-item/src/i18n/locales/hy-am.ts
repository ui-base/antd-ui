import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hy-am */
export default I18n.satisfies(zh).define({
  required: 'Վերբեռնեք ${label}',
  minCount: 'Վերբեռնեք առնվազն {{min}} պատկեր',
  maxCount: 'Կարող եք վերբեռնել առավելագույնը {{max}} պատկեր',
});
