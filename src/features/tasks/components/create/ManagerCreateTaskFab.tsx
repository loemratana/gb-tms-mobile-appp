import * as Haptics from "expo-haptics";

import { TabScreenFab } from "@/shared/ui/navigation/TabScreenFab";

import { useCreateTaskSheet } from "./CreateTaskSheetProvider";

export function ManagerCreateTaskFab() {
  const { open: openCreateTask } = useCreateTaskSheet();

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    openCreateTask();
  };

  return <TabScreenFab onPress={handlePress} onLongPress={handlePress} />;
}
