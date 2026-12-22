const STEPS = [5, 10, 15, 30, 60, 120, 180, 300, 600];
const MAX_INTERVALS = 4;

/** Axis ticks on round durations: 0, 30m, 1h... or 0, 10h, 20h... */
export const getMinuteTicks = (maxMinutes: number) => {
  const top = Math.max(1, maxMinutes);
  const step =
    STEPS.find((candidate) => top / candidate <= MAX_INTERVALS) ??
    Math.ceil(top / MAX_INTERVALS / 600) * 600;

  return Array.from(
    { length: Math.ceil(top / step) + 1 },
    (_, index) => index * step,
  );
};
