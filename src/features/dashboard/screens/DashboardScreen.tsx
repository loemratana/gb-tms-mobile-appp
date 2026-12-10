import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { EmployeeDashboardSkeleton } from "@/features/dashboard/components/EmployeeDashboardSkeleton";
import { TabHeader } from "@/features/dashboard/components/TabHeader";
import { Screen } from "@/shared/ui/layout/Screen";

import EmployeeDashboardScreen from "./EmployeeDashboardScreen";
import ManagerDashboardScreen from "./ManagerDashboardScreen";

/**
 * The Dashboard tab. People who can assign tasks get the overview of what they handed out, the review
 * queue and team analytics; everyone else gets their own tasks. Chosen by permission, not role.
 */
export default function DashboardScreen() {
  const { canAssignTasks, isLoaded } = useCapabilities();

  if (!isLoaded) {
    return (
      <Screen header={<TabHeader variant="profile" />} floatingTabBar>
        <EmployeeDashboardSkeleton />
      </Screen>
    );
  }

  return canAssignTasks ? <ManagerDashboardScreen /> : <EmployeeDashboardScreen />;
}
