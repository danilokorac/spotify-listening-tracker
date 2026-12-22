import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const connectSpotify = () =>
  window.location.assign(`${API_URL}/api/spotify/auth/login`);

const hasStatus = (error: unknown, status: number) =>
  axios.isAxiosError(error) && error.response?.status === status;

export const isNotSignedIn = (error: unknown) => hasStatus(error, 401);

export const isNotFound = (error: unknown) => hasStatus(error, 404);

/** The backend answers 409 when Spotify access has expired. */
export const isReconnectRequired = (error: unknown) => hasStatus(error, 409);
