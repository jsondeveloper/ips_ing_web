// La API entrega fechas locales "AAAA-MM-DD HH:mm:ss"; se tratan como texto
// para que la zona horaria del navegador no las desplace.

export const datePart = (value) => String(value ?? '').slice(0, 10);
export const timePart = (value) => String(value ?? '').slice(11, 16);

/** "2027-03-05 09:00:00" -> "05/03/2027" */
export function formatDate(value) {
  const [year, month, day] = datePart(value).split('-');
  return day ? `${day}/${month}/${year}` : '';
}

/** "14:00" -> "2:00 PM" (o "02:00 PM" con pad). */
export function formatHour(time, { pad = false } = {}) {
  const [hours, minutes] = String(time).split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return '';
  const hour12 = String(hours % 12 || 12);
  return `${pad ? hour12.padStart(2, '0') : hour12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}

/** Fecha de hoy (AAAA-MM-DD) en Colombia. */
export function todayInBogota(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(now);
}

/** Edad cumplida a partir de "AAAA-MM-DD". */
export function calculateAge(birthDate, today = todayInBogota()) {
  if (!birthDate) return null;
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}
