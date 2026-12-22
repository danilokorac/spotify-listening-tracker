import { createContext, useContext } from "react";

export type Theme = "green" | "purple";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: "green",
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);
