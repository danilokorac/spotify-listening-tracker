import { PiWarningCircleFill } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import { Button } from "components/Button/Button";
import { MessageScreen } from "components/MessageScreen/MessageScreen";

export const ConnectErrorPage = () => {
  const navigate = useNavigate();

  return (
    <MessageScreen
      icon={<PiWarningCircleFill aria-hidden />}
      title="Spotify was not connected"
      message="The connection was cancelled or Spotify refused it. Nothing was saved."
      action={<Button onClick={() => navigate("/")}>Back</Button>}
    />
  );
};
