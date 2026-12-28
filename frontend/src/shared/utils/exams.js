export const EXAM_COLORS = {
  Sangre: '#1E6FB8',
  Orina: '#1FA89A',
  'Rayos X': '#0F4C81',
  Ultrasonido: '#2FBF71',
  Electrocardiograma: '#7ED957',
};

export const EXAM_TYPES = Object.keys(EXAM_COLORS);

export const examColor = (type) => EXAM_COLORS[type] || '#1E6FB8';

/** Horario de atención en formato de 24 horas: 08:00 a 17:00. */
export const BUSINESS_HOURS = Array.from({ length: 10 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`);
