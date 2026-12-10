import { Text, View } from "react-native";

import { LottieAnimation } from "@/shared/ui/LottieAnimation";
import { findSticker } from "@/features/celebrations/utils/stickers";

const FALLBACK_EMOJI: Record<string, string> = {
  "confetti-burst": "🎉",
  balloons: "🎈",
  sparkles: "✨",
  fireworks: "🎆",
  hearts: "💖",
};

type CelebrationStickerViewProps = {
  sticker: string | null | undefined;
  size: number;
};

/**
 * An animated wish sticker; falls back to a crisp emoji when running in an older native dev client
 * that was built before `lottie-react-native` was added.
 */
export function CelebrationStickerView({ sticker, size }: CelebrationStickerViewProps) {
  const found = findSticker(sticker);
  if (!found) return null;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${found.label} sticker`}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <LottieAnimation
        source={found.source}
        autoPlay
        loop
        style={{ width: size, height: size }}
        fallback={<Text style={{ fontSize: Math.round(size * 0.56) }}>{FALLBACK_EMOJI[found.key] ?? "🎉"}</Text>}
      />
    </View>
  );
}
