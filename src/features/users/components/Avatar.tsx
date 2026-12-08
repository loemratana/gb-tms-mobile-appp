import { Image } from "expo-image";
import { useState } from "react";
import { Text, View } from "react-native";

import { getRemoteImageSource } from "@/shared/lib/remoteImage";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { colors, toneColors, type Tone } from "@/shared/ui/theme";

export type AvatarSize = 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 64 | 72 | 88;

type AvatarProps = {
  name: string;
  imageUrl?: string | null;
  size?: AvatarSize;
};

const INITIALS_TEXT: Record<AvatarSize, string> = {
  24: "text-micro",
  28: "text-micro",
  32: "text-label",
  36: "text-caption",
  40: "text-body-sm",
  44: "text-body",
  48: "text-headline",
  52: "text-headline",
  64: "text-display",
  72: "text-display",
  88: "text-display",
};

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0]?.[0] ?? "?");
  return letters.toUpperCase();
}

/** Soft tints for initials; each person keeps the same one, so lists are easy to scan. */
const INITIALS_TONES: Tone[] = ["info", "success", "warning", "violet", "error"];

function toneFor(name: string): Tone {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return INITIALS_TONES[Math.abs(hash) % INITIALS_TONES.length];
}

/** Person photo, or their initials on a soft colour picked from their name when there's no photo. */
export function Avatar({ name, imageUrl, size = 36 }: AvatarProps) {
  const accessToken = useAuthStore((state) => state.token);
  const imageSource = getRemoteImageSource(imageUrl, accessToken);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (imageSource && failedImageUrl !== imageUrl) {
    return (
      <Image
        source={imageSource}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.mutedBg }}
        contentFit="cover"
        accessibilityLabel={name}
        onError={() => setFailedImageUrl(imageUrl ?? null)}
      />
    );
  }

  const tone = toneColors[toneFor(name)];
  return (
    <View
      className="items-center justify-center rounded-full"
      style={{ width: size, height: size, backgroundColor: tone.subtle }}
      accessible
      accessibilityLabel={name}
    >
      <Text className={`${INITIALS_TEXT[size]} font-bold`} style={{ color: tone.fg }}>
        {initialsOf(name)}
      </Text>
    </View>
  );
}
