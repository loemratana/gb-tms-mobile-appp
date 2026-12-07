import type { ImageSource } from "expo-image";

import { env, resolveLoopbackForDevice } from "@/config/env";

/** Resolves a (possibly relative) file URL against the API, with `localhost` swapped as for API calls. */
function resolveRemoteUrl(uri: string): URL {
  return new URL(resolveLoopbackForDevice(new URL(uri, env.apiUrl).toString()));
}

export function getRemoteImageUrl(uri: string): string {
  return resolveRemoteUrl(uri).toString();
}

export function getRemoteImageSource(
  uri: string | null | undefined,
  accessToken: string | null,
): ImageSource | null {
  if (!uri) return null;

  const imageUrl = resolveRemoteUrl(uri);
  const apiUrl = resolveRemoteUrl(env.apiUrl);

  const canAuthenticate =
    accessToken !== null &&
    imageUrl.origin === apiUrl.origin;

  return {
    uri: imageUrl.toString(),
    ...(canAuthenticate
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : {}),
  };
}
