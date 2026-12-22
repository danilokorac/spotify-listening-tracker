// src/features/health/api/getHealth.ts
import { api } from "../../../api/client";

export const getHealth = async (): Promise<string> => {
  const response = await api.get("/api/health");
  return response.data;
};
