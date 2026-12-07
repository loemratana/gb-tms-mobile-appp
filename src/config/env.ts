import Constants from "expo-constants";

const DEFAULT_API_PORT = "8080";
const DEFAULT_API_PATH = "/api/v1";

/** `http://localhost…`, `http://127.0.0.1…` or `http://0.0.0.0…` — the computer's own address. */
const LOOPBACK_URL_PATTERN = /^(https?:\/\/)(localhost|127\.0\.0\.1|0\.0\.0\.0)(?=[:/]|$)/i;

/** The address the device used to reach Metro, i.e. the development computer as the device sees it. */
export function getDevelopmentHostname(): string | null {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  return hostUri?.split(":")[0] || null;
}

/**
 * In development, swaps a `localhost` host for the development computer's address. On a phone
 * (an iPhone especially, which has no `adb reverse`), `localhost` is the phone itself, so a backend
 * running on the computer at `localhost:8080` is only reachable through the computer's LAN address.
 * When Metro itself is reached through localhost (simulator, Android emulator with `adb reverse`),
 * nothing changes. Release builds are never rewritten.
 */
export function resolveLoopbackForDevice(url: string): string {
  if (!__DEV__) return url;
  const developmentHostname = getDevelopmentHostname();
  if (!developmentHostname) return url;
  return url.replace(LOOPBACK_URL_PATTERN, `$1${developmentHostname}`);
}

/**
 * Resolution order:
 * 1. EXPO_PUBLIC_API_URL — explicit URL, always wins (staging/production builds). In development a
 *    `localhost` host is swapped for the computer's address (see `resolveLoopbackForDevice`), so
 *    `http://localhost:8080/api/v1` works on a real iPhone or Android phone too.
 * 2. In development, the LAN address the device used to reach Metro, so a physical
 *    device or Android emulator can reach the backend (`localhost` only works on
 *    web/iOS Simulator). Port and path come from EXPO_PUBLIC_API_PORT/EXPO_PUBLIC_API_PATH.
 *
 * EXPO_PUBLIC_* values are inlined at build time, so they must be read with
 * literal `process.env.EXPO_PUBLIC_X` access — not destructured or indexed.
 */
function resolveApiUrl(): string {
  const explicitUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (explicitUrl) {
    return resolveLoopbackForDevice(explicitUrl.replace(/\/+$/, ""));
  }

  const port = process.env.EXPO_PUBLIC_API_PORT?.trim() || DEFAULT_API_PORT;
  const path = process.env.EXPO_PUBLIC_API_PATH?.trim() || DEFAULT_API_PATH;

  if (__DEV__) {
    const hostUri =
      Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
    const devHost = hostUri?.split(":")[0] || "localhost";
    return `http://${devHost}:${port}${path}`;
  }

  // Failing loudly beats a release build silently pointing at localhost.
  throw new Error(
    "EXPO_PUBLIC_API_URL is not set. Define it in .env or in the EAS build profile's env.",
  );
}

export const env = {
  apiUrl: resolveApiUrl(),
} as const;
