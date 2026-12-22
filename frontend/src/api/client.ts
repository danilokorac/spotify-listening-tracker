import axios from "axios";
import { isDemo } from "demo/demoMode";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

if (isDemo) {
  // Loaded only when needed, so the real app does not carry the made-up data.
  api.defaults.adapter = async (config) =>
    (await import("demo/demoApi")).handleRequest(config);
}

export const connectSpotify = () =>
  window.location.assign(`${API_URL}/api/spotify/auth/login`);

const hasStatus = (error: unknown, status: number) =>
  axios.isAxiosError(error) && error.response?.status === status;

export const isNotSignedIn = (error: unknown) => hasStatus(error, 401);

export const isNotFound = (error: unknown) => hasStatus(error, 404);

/** The backend answers 409 when Spotify access has expired. */
export const isReconnectRequired = (error: unknown) => hasStatus(error, 409);
