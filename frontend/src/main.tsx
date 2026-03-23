import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { QueryProvider } from "./app/providers/QueryProvider";
import App from "./app/App";
import { RouterProvider } from "app/providers/RouterProvider";
import { ThemeProvider } from "app/providers/ThemeProvider";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider>
      <ThemeProvider>
        <QueryProvider>
          <App />
        </QueryProvider>
      </ThemeProvider>
    </RouterProvider>
  </React.StrictMode>,
);
