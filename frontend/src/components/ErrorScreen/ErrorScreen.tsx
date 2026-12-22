import { PiWarningCircleFill } from "react-icons/pi";
import { Button } from "components/Button/Button";
import { MessageScreen } from "components/MessageScreen/MessageScreen";

export const ErrorScreen = ({ onRetry }: { onRetry: () => void }) => (
  <MessageScreen
    icon={<PiWarningCircleFill aria-hidden />}
    title="Could not load your stats"
    message="The server is not responding. Check that the backend is running, then try again."
    action={<Button onClick={onRetry}>Try again</Button>}
  />
);
