import { useMemo } from "react";

import { getCapabilities, type Capabilities } from "@/features/auth/utils/permissions";
import { useCurrentUser } from "@/features/users/hooks/useUsers";

export type CapabilitiesState = Capabilities & {
  /**
   * False until the profile has loaded (every capability reads false until then). Screens that pick a
   * whole layout from a capability wait for it, so an assigner doesn't see the member layout flash first.
   */
  isLoaded: boolean;
};

/**
 * What the signed-in user can do, from their current permissions (`GET /users/me`, refreshed with it,
 * so a change an admin makes shows up without signing out).
 */
export function useCapabilities(): CapabilitiesState {
  const { data: currentUser, isError } = useCurrentUser();
  return useMemo(
    // A failed profile load counts as loaded: screens then fall back to the plain layout instead of waiting forever.
    () => ({ ...getCapabilities(currentUser), isLoaded: Boolean(currentUser) || isError }),
    [currentUser, isError],
  );
}
