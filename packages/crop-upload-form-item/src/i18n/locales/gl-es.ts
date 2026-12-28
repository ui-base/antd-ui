import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** gl-es */
export default I18n.satisfies(zh).define({
  required: 'Carga ${label}',
  minCount: 'Carga polo menos {{min}} imaxes',
  maxCount: 'Podes cargar como máximo {{max}} imaxes',
});
