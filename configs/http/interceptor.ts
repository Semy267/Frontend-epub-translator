import axios from "axios";

export const Base = axios.create();

Base.interceptors.request.use((request) => {
  if (
    request.url?.startsWith("/api/") &&
    !request.url.startsWith("/api/backend/")
  ) {
    request.url = `/api/backend/${request.url.slice("/api/".length)}`;
  }
  return request;
});
