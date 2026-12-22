import { SegmentedControl } from "components/SegmentedControl/SegmentedControl";
import { PERIOD_OPTIONS, type StatsPeriod } from "../../api/statsPeriod";

interface Props {
  value: StatsPeriod;
  onChange: (period: StatsPeriod) => void;
}

export const PeriodControl = (props: Props) => (
  <SegmentedControl label="Period" options={PERIOD_OPTIONS} {...props} />
);
