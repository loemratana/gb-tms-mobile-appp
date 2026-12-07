import { AppTabs } from "@/shared/ui/navigation/AppTabs";
import { EMPLOYEE_TAB_ICONS } from "@/shared/ui/navigation/tabIcons";

export default function EmployeeTabsLayout() {
  return <AppTabs tabs={EMPLOYEE_TAB_ICONS} />;
}
