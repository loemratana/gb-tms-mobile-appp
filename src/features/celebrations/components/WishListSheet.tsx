import { BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WishRow } from "@/features/celebrations/components/WishRow";
import { useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import type { Celebration } from "@/features/celebrations/types/celebration.types";
import { celebrationId, wishListHeading } from "@/features/celebrations/utils/celebration.utils";
import { SheetHeader, sheetBackgroundStyle, sheetHandleIndicatorStyle, useSheetAnimationConfigs, useSheetBackdrop } from "@/shared/ui/BottomSheet";

export type WishListSheetRef = {
  present: (celebration: Celebration) => void;
  dismiss: () => void;
};

/**
 * Everyone's wishes for one celebration, newest first. Reads the celebration from the live query,
 * so a wish that arrives (or that you send) while it is open shows up.
 */
export const WishListSheet = forwardRef<WishListSheetRef>(function WishListSheet(_, ref) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const snapPoints = useMemo(() => ["60%", "92%"], []);
  const renderBackdrop = useSheetBackdrop();
  const animationConfigs = useSheetAnimationConfigs();
  const [shown, setShown] = useState<Celebration | null>(null);
  const { data } = useTodayCelebrations();

  useImperativeHandle(ref, () => ({
    present: (celebration) => {
      setShown(celebration);
      sheetRef.current?.present();
    },
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  const celebration = (shown && data?.find((item) => celebrationId(item) === celebrationId(shown))) ?? shown;
  const heading = celebration ? wishListHeading(celebration) : null;
  const hiddenCount = celebration ? celebration.wishCount - celebration.wishes.length : 0;

  return (
    <BottomSheetModal
      animationConfigs={animationConfigs}
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      backgroundStyle={sheetBackgroundStyle}
      handleIndicatorStyle={sheetHandleIndicatorStyle}
    >
      {celebration && heading ? (
        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: Math.max(insets.bottom, 16) + 16 }}
          showsVerticalScrollIndicator={false}
        >
          <SheetHeader title={heading.title} subtitle={heading.subtitle} onClose={() => sheetRef.current?.dismiss()} />

          {celebration.wishes.length === 0 ? (
            <View className="items-center py-10">
              <Text style={{ fontSize: 34 }}>💌</Text>
              <Text className="mt-2 text-body-sm text-fg-soft">No wishes yet</Text>
            </View>
          ) : (
            celebration.wishes.map((wish) => <WishRow key={wish.id} wish={wish} />)
          )}

          {hiddenCount > 0 ? (
            <Text className="mt-2 text-center text-caption text-fg-soft">
              {`and ${hiddenCount} earlier ${hiddenCount === 1 ? "wish" : "wishes"}`}
            </Text>
          ) : null}
        </BottomSheetScrollView>
      ) : null}
    </BottomSheetModal>
  );
});
