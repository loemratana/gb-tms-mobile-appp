import { View } from "react-native";

import { Button } from "@/shared/ui/Button";

type TaskReviewBarProps = {
  isLoading: boolean;
  bottomInset: number;
  onReject: () => void;
  onApprove: () => void;
};

/** Pinned bar for a reviewer deciding pending work: Reject or Approve. */
export function TaskReviewBar({ isLoading, bottomInset, onReject, onApprove }: TaskReviewBarProps) {
  return (
    <View
      className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface px-4 pt-3"
      style={{ paddingBottom: Math.max(bottomInset, 12) }}
    >
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button label="Reject" variant="outline" icon="close" disabled={isLoading} onPress={onReject} />
        </View>
        <View className="flex-1">
          <Button label="Approve" icon="checkmark" isLoading={isLoading} onPress={onApprove} />
        </View>
      </View>
    </View>
  );
}
