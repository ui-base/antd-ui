import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** nl-nl */
export default I18n.satisfies(zh).define({
  title: 'Afbeelding bijsnijden',
  failed: 'Bijsnijden mislukt',
  invalidType: 'Niet-ondersteund afbeeldingsformaat',
  maxFileSize: 'De afbeelding mag niet groter zijn dan {{size}}',
  zoomIn: 'Inzoomen',
  zoomOut: 'Uitzoomen',
  remove: 'Verwijderen',
  upload: 'Uploaden',
  select: 'Afbeelding kiezen',
  preview: 'Voorbeeld',
  dragTitle: 'Klik of sleep een afbeelding hierheen',
  dragHint: 'Gangbare formaten, bijsnijden na selectie',
});
