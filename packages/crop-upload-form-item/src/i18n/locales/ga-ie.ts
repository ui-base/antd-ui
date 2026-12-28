import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ga-ie */
export default I18n.satisfies(zh).define({
  required: 'Uaslódáil ${label}',
  minCount: 'Uaslódáil {{min}} íomhá ar a laghad',
  maxCount: 'Is féidir {{max}} íomhá ar a mhéad a uaslódáil',
});
