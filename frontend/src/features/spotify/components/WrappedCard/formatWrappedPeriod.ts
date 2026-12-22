import dayjs from "dayjs";

export const formatWrappedPeriod = ({
  year,
  month,
}: {
  year: number;
  month: number | null;
}) =>
  month
    ? dayjs(new Date(year, month - 1, 1)).format("MMMM YYYY")
    : String(year);
