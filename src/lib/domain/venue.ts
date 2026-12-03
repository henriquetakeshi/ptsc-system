import type { Campus } from './model';

export const MEETING_VENUE = {
  pt: 'Espaço físico da Joyful Village',
  en: 'Joyful Village premises'
};

export const MEETING_VENUE_PENDING = { pt: 'Local a confirmar pela administração', en: 'Location to be confirmed by administration' };
export function approvedInPersonVenue(campus: Campus | undefined) {
  return campus === 'Park Way' ? MEETING_VENUE : campus === 'IATE' ? { pt: 'Unidade IATE da Joyful Village', en: 'Joyful Village IATE campus' } : undefined;
}
