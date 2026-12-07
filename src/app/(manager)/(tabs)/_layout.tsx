import { usePendingReviewCount } from "@/features/tasks/hooks/usePendingReviewCount";
import { AppTabs } from "@/shared/ui/navigation/AppTabs";
import { MANAGER_TAB_ICONS } from "@/shared/ui/navigation/tabIcons";

export default function ManagerTabsLayout() {
  // Work waiting for review is flagged on the Dashboard tab, where its call to action lives.
  const { count: pendingReviewCount } = usePendingReviewCount();

  return <AppTabs tabs={MANAGER_TAB_ICONS} badgeCounts={{ dashboard: pendingReviewCount }} />;
}
