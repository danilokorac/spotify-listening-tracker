import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Opens a new page at the top; going back keeps the browser's own scroll position. */
export const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
};
