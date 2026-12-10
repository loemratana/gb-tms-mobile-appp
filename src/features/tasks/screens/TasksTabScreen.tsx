import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { TaskListSkeleton } from "@/features/tasks/components/list/TaskRowSkeleton";

import ManagerTasksScreen from "./ManagerTasksScreen";
import MyTasksScreen from "./MyTasksScreen";

/**
 * The Tasks tab. People who can assign tasks see what they handed out (their own tasks are under the
 * dashboard's "My work"); everyone else sees the tasks assigned to them. Chosen by permission, not role.
 */
export default function TasksTabScreen() {
  const { canAssignTasks, isLoaded } = useCapabilities();

  if (!isLoaded) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-screen">
        <View className="px-4 pt-4">
          <TaskListSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  return canAssignTasks ? <ManagerTasksScreen /> : <MyTasksScreen />;
}
