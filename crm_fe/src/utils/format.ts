/**
 * Helper to format Time values from backend (either string "HH:mm:ss" or array [HH, mm])
 */
export const formatTimeToHHMM = (time: any): string => {
  if (!time) return '';
  if (Array.isArray(time)) {
    const hh = String(time[0]).padStart(2, '0');
    const mm = String(time[1]).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  if (typeof time === 'string') {
    return time.substring(0, 5); // "08:00:00" -> "08:00"
  }
  return '';
};

/**
 * Helper to format Date string
 */
export const formatDate = (dateStr: any): string => {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return String(dateStr);
  }
};
