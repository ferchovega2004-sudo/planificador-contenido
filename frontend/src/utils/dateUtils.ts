/**
 * Utilidades centralizadas para el manejo de fechas seguras frente a zonas horarias.
 * Evita el problema común de desfase de 1 día (ej. en Colombia UTC-5) al guardar
 * o leer fechas en formatos ISO / UTC vs Fecha Local.
 */

/**
 * Convierte cualquier valor de fecha (string ISO, string YYYY-MM-DD, timestamp o Date)
 * a un string de formato 'YYYY-MM-DD' adecuado para inputs HTML de tipo date.
 */
export const toLocalDateInputString = (dateValue: string | number | Date | null | undefined): string => {
  if (dateValue === null || dateValue === undefined) return '';

  if (typeof dateValue === 'number') {
    const parsed = new Date(dateValue);
    if (isNaN(parsed.getTime())) return '';
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  if (typeof dateValue === 'string') {
    const trimmed = dateValue.trim();
    if (!trimmed) return '';

    // Si ya viene en formato YYYY-MM-DD directamente al inicio
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.substring(0, 10);
    }

    // Si es una fecha ISO que contiene 'T'
    if (trimmed.includes('T')) {
      return trimmed.split('T')[0];
    }

    const parsed = new Date(trimmed);
    if (isNaN(parsed.getTime())) return '';
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  if (dateValue instanceof Date) {
    if (isNaN(dateValue.getTime())) return '';
    const year = dateValue.getFullYear();
    const month = String(dateValue.getMonth() + 1).padStart(2, '0');
    const day = String(dateValue.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return '';
};

/**
 * Convierte un string de fecha (ej. 'YYYY-MM-DD'), timestamp o Date a un ISO string fijado a las 12:00:00 UTC.
 * Al fijar la hora a las 12:00:00 UTC (mediodía), se garantiza que en cualquier zona horaria
 * del mundo (desde UTC-11 hasta UTC+12) la fecha local corresponda exactamente al mismo día calendario.
 */
export const toISODateString = (dateValue: string | number | Date | null | undefined): string | null => {
  if (!dateValue) return null;

  const dateInputStr = toLocalDateInputString(dateValue);
  if (!dateInputStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateInputStr)) {
    return null;
  }

  return `${dateInputStr}T12:00:00.000Z`;
};

/**
 * Formatea una fecha para visualización en español de forma segura,
 * evitando que cambie de día por desfase horario.
 */
export const formatDateDisplay = (
  dateValue: string | number | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }
): string => {
  if (!dateValue) return 'Sin fecha';

  const dateStr = toLocalDateInputString(dateValue);
  if (!dateStr) return 'Sin fecha';

  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const day = parseInt(dayStr, 10);

  // Crear fecha local pura usando año, mes y día exactos al mediodía local
  const localDate = new Date(year, month, day, 12, 0, 0);
  if (isNaN(localDate.getTime())) return 'Fecha inválida';

  return localDate.toLocaleDateString('es-ES', options);
};

/**
 * Comprueba si dos fechas corresponden al mismo día calendario.
 */
export const isSameCalendarDay = (
  dateA: string | number | Date | null | undefined,
  dateB: string | number | Date | null | undefined
): boolean => {
  const strA = toLocalDateInputString(dateA);
  const strB = toLocalDateInputString(dateB);
  if (!strA || !strB) return false;
  return strA === strB;
};

/**
 * Compara dos fechas por día calendario.
 * Retorna negativo si dateA < dateB, positivo si dateA > dateB, 0 si son iguales.
 */
export const compareCalendarDates = (
  dateA: string | number | Date | null | undefined,
  dateB: string | number | Date | null | undefined
): number => {
  const strA = toLocalDateInputString(dateA);
  const strB = toLocalDateInputString(dateB);
  if (!strA && !strB) return 0;
  if (!strA) return 1;
  if (!strB) return -1;
  return strA.localeCompare(strB);
};

/**
 * Genera un objeto Date local a partir de un string 'YYYY-MM-DD'
 * fijado a las 12:00:00 para evitar desbordamientos de zona horaria.
 */
export const parseLocalDate = (dateValue: string | number | Date | null | undefined): Date => {
  const str = toLocalDateInputString(dateValue);
  if (!str) return new Date();
  const [yearStr, monthStr, dayStr] = str.split('-');
  return new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1, parseInt(dayStr, 10), 12, 0, 0);
};
