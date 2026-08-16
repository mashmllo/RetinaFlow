import axios from "axios";
import type {
  ApiErrorEnvelope,
  CreatePatientRequest,
  LoginResponse,
  PageResponse,
  Patient,
  ScreeningCase,
  User
} from "./types";

export const AUTH_TOKEN_KEY = "opticflow.accessToken";

const configuredBaseUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
const apiBaseUrl = configuredBaseUrl.endsWith("/api/v1")
  ? configuredBaseUrl
  : `${configuredBaseUrl}/api/v1`;

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 15_000
});

apiClient.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers["X-Correlation-ID"] = crypto.randomUUID();
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      window.dispatchEvent(new Event("opticflow:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError<ApiErrorEnvelope>(error)) {
    return fallback;
  }

  if (!error.response) {
    return "The OpticFlow backend is unavailable. Start Docker Compose and try again.";
  }

  const apiError = error.response.data?.error;
  if (!apiError) {
    return fallback;
  }

  const fieldDetail = apiError.fieldErrors?.map((item) => item.message).join(" ");
  return fieldDetail ? `${apiError.message} ${fieldDetail}` : apiError.message;
}

export const authApi = {
  async login(email: string, password: string) {
    const response = await apiClient.post<LoginResponse>("/auth/login", { email, password });
    return response.data;
  },

  async me() {
    const response = await apiClient.get<User>("/auth/me");
    return response.data;
  }
};

export const patientApi = {
  async list(page = 0, size = 100) {
    const response = await apiClient.get<PageResponse<Patient>>("/patients", {
      params: { page, size }
    });
    return response.data;
  },

  async create(request: CreatePatientRequest) {
    const response = await apiClient.post<Patient>("/patients", request);
    return response.data;
  }
};

export const caseApi = {
  async list(page = 0, size = 100) {
    const response = await apiClient.get<PageResponse<ScreeningCase>>("/cases", {
      params: { page, size }
    });
    return response.data;
  },

  async get(caseId: string) {
    const response = await apiClient.get<ScreeningCase>(`/cases/${caseId}`);
    return response.data;
  },

  async create(patientId: string) {
    const response = await apiClient.post<ScreeningCase>("/cases", { patientId });
    return response.data;
  }
};
