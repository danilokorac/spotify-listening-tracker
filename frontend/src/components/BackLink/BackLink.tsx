import { PiArrowLeftBold } from "react-icons/pi";
import { Link } from "react-router-dom";
import styles from "./BackLink.module.scss";

export const BackLink = ({ to }: { to: string }) => (
  <Link to={to} className={styles.link}>
    <PiArrowLeftBold aria-hidden />
    Dashboard
  </Link>
);
