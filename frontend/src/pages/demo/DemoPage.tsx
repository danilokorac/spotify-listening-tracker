import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { enterDemo, isDemo } from "demo/demoMode";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";

/** A link to share: opens the demo right away. */
export const DemoPage = () => {
  useEffect(() => {
    if (!isDemo) enterDemo();
  }, []);

  return isDemo ? <Navigate to="/" replace /> : <LoadingScreen />;
};
