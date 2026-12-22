import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { TimelineGroupBy } from "../api/getTimeline";
import { GROUPINGS_BY_PERIOD, PERIOD_OPTIONS } from "../api/statsPeriod";
import type { StatsPeriod } from "../api/statsPeriod";
import { PERIOD_PARAM } from "../links";

/** The period lives in the URL, so it survives moving between pages and reloading. */
export const useStatsPeriod = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get(PERIOD_PARAM);
  const period: StatsPeriod =
    PERIOD_OPTIONS.find((option) => option.value === param)?.value ??
    "ALL_TIME";

  const [chosenGroupBy, setGroupBy] = useState<TimelineGroupBy | null>(null);
  const available = GROUPINGS_BY_PERIOD[period];
  const groupBy =
    chosenGroupBy && available.includes(chosenGroupBy)
      ? chosenGroupBy
      : available[0];

  const setPeriod = (next: StatsPeriod) => {
    setGroupBy(null);
    setSearchParams(next === "ALL_TIME" ? {} : { [PERIOD_PARAM]: next }, {
      replace: true,
    });
  };

  return { period, setPeriod, groupBy, setGroupBy };
};
