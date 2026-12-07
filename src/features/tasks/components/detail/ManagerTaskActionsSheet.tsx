import {
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from "@gorhom/bottom-sheet";
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  sheetBackgroundStyle,
  sheetHandleIndicatorStyle,
  SheetHeader,
  useSheetBackdrop,
} from "@/shared/ui/BottomSheet";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { selectionFeedback } from "@/shared/lib/haptics";
import { colors, getAndroidRipple, pressFeedback, toneColors, type Tone } from "@/shared/ui/theme";

export type ManagerTaskActionsSheetRef = {
  present: () => void;
  dismiss: () => void;
};

type ManagerTaskActionsSheetProps = {
  onReassign: () => void;
  onChangePriority: () => void;
  /** False for a group task: people are added through member subtasks, so the server refuses reassigning it. */
  canReassign?: boolean;
  /** Shown only when provided and canDelete is true. */
  onDelete?: () => void;
  canDelete?: boolean;
};

type ActionKey = "reassign" | "change_priority" | "delete";

type ActionItem = {
  key: ActionKey;
  title: string;
  subtitle: string;
  icon: IconName;
  tone: Tone;
  isDestructive?: boolean;
};

const ACTIONS: ActionItem[] = [
  {
    key: "reassign",
    title: "Reassign task",
    subtitle: "Change who is responsible for this task",
    icon: "person-add-outline",
    tone: "info",
  },
  {
    key: "change_priority",
    title: "Change priority",
    subtitle: "Update urgency level from Low to Urgent",
    icon: "flag-outline",
    tone: "warning",
  },
  {
    key: "delete",
    title: "Delete task",
    subtitle: "Permanently remove this task and its subtasks",
    icon: "trash-outline",
    tone: "error",
    isDestructive: true,
  },
];

export const ManagerTaskActionsSheet = forwardRef<
  ManagerTaskActionsSheetRef,
  ManagerTaskActionsSheetProps
>(function ManagerTaskActionsSheet(
  {
    onReassign,
    onChangePriority,
    canReassign = true,
    onDelete,
    canDelete = false,
  },
  ref,
) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const pendingActionRef = useRef<ActionKey | null>(null);
  const insets = useSafeAreaInsets();

  const animationConfigs = useBottomSheetSpringConfigs({
    damping: 80,
    stiffness: 520,
    mass: 0.28,
    overshootClamping: true,
  });

  useImperativeHandle(ref, () => ({
    present: () => sheetRef.current?.present(),
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  const renderBackdrop = useSheetBackdrop();

  const runPendingAction = useCallback(() => {
    const key = pendingActionRef.current;
    pendingActionRef.current = null;
    if (!key) return;

    if (key === "reassign") onReassign();
    if (key === "change_priority") onChangePriority();
    if (key === "delete") onDelete?.();
  }, [onReassign, onChangePriority, onDelete]);

  const handleAction = (key: ActionKey) => {
    selectionFeedback();
    pendingActionRef.current = key;
    sheetRef.current?.dismiss();
  };

  const primaryActions = ACTIONS.filter((action) => {
    if (action.isDestructive) return false;
    if (action.key === "reassign") return canReassign;
    return true;
  });
  const deleteAction = canDelete && Boolean(onDelete) ? ACTIONS.find((action) => action.isDestructive) : undefined;

  return (
    <BottomSheetModal
      ref={sheetRef}
      enablePanDownToClose
      animateOnMount
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      onDismiss={runPendingAction}
      backgroundStyle={sheetBackgroundStyle}
      handleIndicatorStyle={sheetHandleIndicatorStyle}
    >
      <BottomSheetView
        style={{
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: Math.max(insets.bottom + 12, 24),
        }}
      >
        <SheetHeader
          title="Task actions"
          subtitle="Manage assignees, priority, or remove this task"
          onClose={() => sheetRef.current?.dismiss()}
        />

        <View className="gap-2">
          {primaryActions.map((action) => {
            const tone = toneColors[action.tone];
            return (
              <Pressable
                key={action.key}
                onPress={() => handleAction(action.key)}
                android_ripple={getAndroidRipple()}
                accessibilityRole="button"
                accessibilityLabel={action.title}
                accessibilityHint={action.subtitle}
                className={`flex-row items-center gap-3 rounded-xl bg-field px-3.5 py-3 ${
                  pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""
                }`}
              >
                <View
                  className="h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: tone.subtle }}
                >
                  <Icon name={action.icon} size={18} color={tone.color} />
                </View>

                <View className="min-w-0 flex-1">
                  <Text className="text-body-sm font-semibold text-fg">{action.title}</Text>
                  <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={1}>
                    {action.subtitle}
                  </Text>
                </View>

                <Icon name="chevron-forward" size={16} color={colors.textSubtle} />
              </Pressable>
            );
          })}
        </View>

        {deleteAction ? (
          <View className="mt-3 border-t border-line-soft pt-3">
            <Pressable
              onPress={() => handleAction(deleteAction.key)}
              android_ripple={getAndroidRipple()}
              accessibilityRole="button"
              accessibilityLabel={deleteAction.title}
              accessibilityHint={deleteAction.subtitle}
              className={`flex-row items-center gap-3 rounded-xl bg-error-subtle px-3.5 py-3 ${
                pressFeedback.showsPressedHighlight ? "active:opacity-80" : ""
              }`}
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface">
                <Icon name={deleteAction.icon} size={18} color={toneColors.error.color} />
              </View>

              <View className="min-w-0 flex-1">
                <Text className="text-body-sm font-semibold text-error-fg">{deleteAction.title}</Text>
                <Text className="mt-0.5 text-caption text-error-fg" style={{ opacity: 0.85 }} numberOfLines={1}>
                  {deleteAction.subtitle}
                </Text>
              </View>
            </Pressable>
          </View>
        ) : null}
      </BottomSheetView>
    </BottomSheetModal>
  );
});
