import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Priority } from "@/features/tasks/types/task.types";
import { PRIORITY_PICKER_OPTIONS } from "@/features/tasks/utils/createTaskOptions";
import { selectionFeedback } from "@/shared/lib/haptics";
import {
  SheetHeader,
  sheetBackgroundStyle,
  sheetHandleIndicatorStyle,
  useSheetAnimationConfigs, useSheetBackdrop,
} from "@/shared/ui/BottomSheet";
import { Icon } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback, priorityTone, toneColors } from "@/shared/ui/theme";

export type TaskPrioritySheetRef = {
  present: () => void;
  dismiss: () => void;
};

type TaskPrioritySheetProps = {
  /** The task's current priority; shown selected. */
  current: Priority;
  onSelect: (priority: Priority) => void;
};

/** Pick a task's priority from a clean list of selectable options. */
export const TaskPrioritySheet = forwardRef<TaskPrioritySheetRef, TaskPrioritySheetProps>(
  function TaskPrioritySheet({ current, onSelect }, ref) {
    const sheetRef = useRef<BottomSheetModal>(null);
    const insets = useSafeAreaInsets();
    const renderBackdrop = useSheetBackdrop();
    const animationConfigs = useSheetAnimationConfigs();

    useImperativeHandle(ref, () => ({
      present: () => sheetRef.current?.present(),
      dismiss: () => sheetRef.current?.dismiss(),
    }));

    const handleSelect = (priority: Priority) => {
      selectionFeedback();
      sheetRef.current?.dismiss();
      if (priority !== current) onSelect(priority);
    };

    return (
      <BottomSheetModal
        animationConfigs={animationConfigs}
        ref={sheetRef}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={sheetBackgroundStyle}
        handleIndicatorStyle={sheetHandleIndicatorStyle}
      >
        <BottomSheetView
          style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: Math.max(insets.bottom + 12, 24) }}
        >
          <SheetHeader
            title="Change priority"
            subtitle="Set how urgently this task needs attention"
            onClose={() => sheetRef.current?.dismiss()}
          />

          <View className="gap-2" accessibilityRole="radiogroup" accessibilityLabel="Priority">
            {PRIORITY_PICKER_OPTIONS.map((option) => {
              const isSelected = option.value === current;
              const tone = toneColors[priorityTone[option.value]];

              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelect(option.value)}
                  android_ripple={getAndroidRipple()}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${option.label} priority`}
                  accessibilityHint={option.description}
                  className={`flex-row items-center gap-3 rounded-xl px-3.5 py-3 ${
                    isSelected
                      ? "bg-brand-subtle"
                      : `bg-field ${pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""}`
                  }`}
                >
                  <View
                    className="h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: tone.subtle }}
                  >
                    <Icon name="flag" size={18} color={tone.color} />
                  </View>

                  <View className="min-w-0 flex-1">
                    <Text
                      className={`text-body-sm font-semibold ${
                        isSelected ? "text-brand-strong" : "text-fg"
                      }`}
                    >
                      {option.label}
                    </Text>
                    {option.description ? (
                      <Text className="mt-0.5 text-caption text-fg-soft">{option.description}</Text>
                    ) : null}
                  </View>

                  <View
                    className={`h-5 w-5 items-center justify-center rounded-full ${
                      isSelected ? "bg-brand" : "border border-line-strong bg-surface"
                    }`}
                  >
                    {isSelected ? <Icon name="checkmark" size={12} color={colors.textInverse} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);
