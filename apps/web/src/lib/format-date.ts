import moment from 'moment';

export function formatListingDate(value: string): string {
  const parsed = moment(value);
  if (!parsed.isValid()) {
    return '—';
  }
  const day = parsed.format('Do MMM YYYY');
  const hour = parsed.format('h');
  const meridiem = parsed.format('A');
  if (parsed.minutes() === 0) {
    return `${day} ${hour} ${meridiem}`;
  }
  return `${day} ${hour}:${parsed.format('mm')} ${meridiem}`;
}
