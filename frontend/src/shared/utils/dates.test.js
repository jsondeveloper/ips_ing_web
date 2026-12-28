import { describe, expect, it } from 'vitest';
import { calculateAge, formatDate, formatHour, todayInBogota } from './dates';

describe('fechas', () => {
  it('calcula la edad cumplida, incluido el día del cumpleaños', () => {
    expect(calculateAge('1990-05-10', '2027-05-09')).toBe(36);
    expect(calculateAge('1990-05-10', '2027-05-10')).toBe(37);
    expect(calculateAge('', '2027-05-10')).toBeNull();
  });

  it('usa la fecha de Colombia, no la UTC', () => {
    expect(todayInBogota(new Date('2027-03-11T03:00:00Z'))).toBe('2027-03-10');
  });

  it('formatea fecha y hora', () => {
    expect(formatDate('2027-03-05 09:00:00')).toBe('05/03/2027');
    expect(formatHour('14:00')).toBe('2:00 PM');
    expect(formatHour('09:00', { pad: true })).toBe('09:00 AM');
  });
});
