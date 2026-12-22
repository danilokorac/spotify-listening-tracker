/** 45 → "45m", 125 → "2h 5m", 6000 → "100h" */
export const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${rest}m`;
  if (hours >= 100 || rest === 0) return `${hours.toLocaleString()}h`;
  return `${hours}h ${rest}m`;
};
