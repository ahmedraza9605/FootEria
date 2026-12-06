import { API_BASE } from "@/constants/api";
import axios from "axios";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    console.error("API request failed:", error.message);
    return Promise.reject(error);
  }
);

export default api;
