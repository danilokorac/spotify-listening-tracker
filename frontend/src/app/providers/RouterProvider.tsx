import { BrowserRouter } from "react-router-dom";

export const RouterProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      {children}
    </BrowserRouter>
  );
};
