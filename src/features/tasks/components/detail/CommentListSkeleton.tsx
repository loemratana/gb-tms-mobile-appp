import { View } from "react-native";

import { SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";

/** Placeholder threads alternate sides like a real conversation: theirs (with avatar), then mine. */
const PLACEHOLDER_BUBBLES = [
  { isMine: false, lines: 2, width: "70%" },
  { isMine: true, lines: 1, width: "55%" },
  { isMine: false, lines: 1, width: "45%" },
] as const;

/** Loading placeholder with CommentList's layout: author line, bubble, time. */
export function CommentListSkeleton({ count = PLACEHOLDER_BUBBLES.length }: { count?: number }) {
  return (
    <View className="mb-4 gap-4" accessibilityLabel="Loading comments">
      {PLACEHOLDER_BUBBLES.slice(0, count).map((bubble, index) => (
        <View key={index} className={`flex-row items-end gap-2 ${bubble.isMine ? "justify-end" : "justify-start"}`}>
          {bubble.isMine ? null : <SkeletonCircle size={28} />}
          <View className={`w-[78%] ${bubble.isMine ? "items-end" : "items-start"}`}>
            {bubble.isMine ? null : (
              <View className="mb-1 ml-1 w-24">
                <SkeletonText className="text-micro font-semibold" />
              </View>
            )}
            <View className="w-full rounded-2xl bg-field px-3.5 py-2.5" style={{ width: bubble.width }}>
              <SkeletonText className="text-caption" lines={bubble.lines} width="70%" />
            </View>
            <View className={`mt-1 w-10 ${bubble.isMine ? "mr-1" : "ml-1"}`}>
              <SkeletonText className="text-micro" />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
