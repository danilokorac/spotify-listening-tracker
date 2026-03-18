// src/features/health/hooks/useHealthQuery.ts
import { useQuery } from "@tanstack/react-query";
import { getHealth } from "../api/getHealth";

export const useHealthQuery = () =>
  useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });
