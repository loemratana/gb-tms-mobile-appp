import { useAuthStore } from "@/features/auth/stores/authStore";

type RouteGuards = {
  isSignedIn: boolean;
};

/**
 * Single source of truth for which route groups the current session may open. There is one signed-in
 * area for everyone; what each screen shows inside it follows the user's permissions.
 */
export function useRouteGuards(): RouteGuards {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  return { isSignedIn: Boolean(token && user) };
}
