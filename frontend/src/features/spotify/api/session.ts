import { api } from "api/client";

export const signIn = async (code: string) => {
  await api.post("/api/session", { code });
  return true;
};

export const signOut = async () => {
  await api.delete("/api/session");
};
