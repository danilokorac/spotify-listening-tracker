// src/app/providers/QueryProvider.tsx
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // The backend syncs on its own, so pick up new plays while the page is open.
      refetchInterval: 5 * 60_000,
      retry: 1,
    },
  },
});

interface IProps {
  children: ReactNode;
}

export const QueryProvider = ({ children }: IProps) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
