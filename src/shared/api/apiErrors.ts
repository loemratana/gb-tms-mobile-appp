import { isAxiosError } from "axios";

/** Envelope every task-management-api response is wrapped in. */
export type ApiEnvelope<T> = {
  status?: string;
  message: string;
  success: boolean;
  data: T;
  metadata?: unknown;
  timestamp: string;
};

/** Shape of the response body on a non-2xx task-management-api error. */
export type ApiErrorResponse = {
  success: false;
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  fieldErrors?: { field: string; message: string }[];
};

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

/**
 * Turns any thrown value into a message that is safe to show the user, so UI
 * code never has to understand Axios error shapes.
 */
export function getApiErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    const serverMessage = error.response?.data?.message;
    if (serverMessage) return serverMessage;
    if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";
    if (!error.response) return "Can't reach the server. Check your connection and try again.";
    return fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
