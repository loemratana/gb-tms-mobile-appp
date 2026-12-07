import { LinearGradient } from "expo-linear-gradient";
import { useId, type ReactNode } from "react";
import { Text, View } from "react-native";
import Svg, { Defs, G, Path, Stop, LinearGradient as SvgLinearGradient } from "react-native-svg";

import { colors, palette } from "@/shared/ui/theme";

const LEAF_PATH = "M 0 0 C 3 -6.5 9.5 -12.5 16 -14.5 C 12.5 -5.5 6.5 -1 0 0 Z";
const STEM_PATH = "M 58 138 C 14 114 10 38 56 12";

const LEAF_NODES: { x: number; y: number; rotate: number; scale: number }[] = [
  { x: 52, y: 134, rotate: -72, scale: 0.78 },
  { x: 43, y: 127, rotate: -112, scale: 0.84 },
  { x: 42, y: 124, rotate: -30, scale: 0.86 },
  { x: 32, y: 112, rotate: -98, scale: 0.94 },
  { x: 33, y: 108, rotate: -18, scale: 0.94 },
  { x: 24, y: 94, rotate: -84, scale: 1.02 },
  { x: 26, y: 90, rotate: -6, scale: 1.0 },
  { x: 20, y: 74, rotate: -70, scale: 1.04 },
  { x: 23, y: 70, rotate: 6, scale: 1.0 },
  { x: 21, y: 54, rotate: -56, scale: 1.0 },
  { x: 25, y: 50, rotate: 18, scale: 0.96 },
  { x: 28, y: 36, rotate: -42, scale: 0.92 },
  { x: 32, y: 33, rotate: 28, scale: 0.88 },
  { x: 40, y: 22, rotate: -24, scale: 0.84 },
  { x: 52, y: 14, rotate: 22, scale: 0.8 },
];

function LaurelBranch({
  side,
  gradientId,
  wreathHeight,
  solidColor,
}: {
  side: "left" | "right";
  gradientId: string;
  wreathHeight: number;
  solidColor?: string;
}) {
  const width = Math.round((wreathHeight * 68) / 148);
  const fill = solidColor ?? `url(#${gradientId})`;
  const stroke = solidColor ?? `url(#${gradientId})`;

  return (
    <View style={side === "right" ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Svg width={width} height={wreathHeight} viewBox="0 0 68 148" accessible={false}>
        <Defs>
          <SvgLinearGradient id={gradientId} x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0%" stopColor="#FDE68A" />
            <Stop offset="48%" stopColor="#F59E0B" />
            <Stop offset="100%" stopColor="#B45309" />
          </SvgLinearGradient>
        </Defs>
        <Path d={STEM_PATH} stroke={stroke} strokeWidth={1.7} strokeLinecap="round" fill="none" />
        {LEAF_NODES.map((leaf, index) => (
          <G
            key={index}
            transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale})`}
          >
            <Path d={LEAF_PATH} fill={fill} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

/** Crisp metallic gold pill emblem inside the laurel crest. */
export function AwardGoldPill({ label = "GOLD" }: { label?: string }) {
  return (
    <LinearGradient
      colors={["#FBBF24", palette.amber[500], "#B45309"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 999 }}
      className="px-3.5 py-1"
    >
      <Text className="text-micro font-extrabold uppercase tracking-widest text-white">{label}</Text>
    </LinearGradient>
  );
}

/** Symmetrical botanical laurel wreath framing the Top Performers award header or #1 champion crest. */
export function AwardLaurelWreath({
  children,
  wreathHeight = 148,
  tone = "gold",
}: {
  children: ReactNode;
  wreathHeight?: number;
  tone?: "gold" | "ink";
}) {
  const uid = useId().replace(/:/g, "");
  const solidColor = tone === "ink" ? colors.text : undefined;

  return (
    <View className="flex-row items-center justify-center">
      <LaurelBranch side="left" gradientId={`${uid}-l`} wreathHeight={wreathHeight} solidColor={solidColor} />
      <View className="min-w-0 shrink items-center px-1.5">{children}</View>
      <LaurelBranch side="right" gradientId={`${uid}-r`} wreathHeight={wreathHeight} solidColor={solidColor} />
    </View>
  );
}
