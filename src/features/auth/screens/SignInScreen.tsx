import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import type { AnimationObject } from "lottie-react-native";
import { useState } from "react";
import { Controller } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import appointmentBookingAnimation from "@/assets/lottie/auth/appointment-booking.json";
import completedTaskFilesAnimation from "@/assets/lottie/auth/completed-task-files.json";
import congratulationSuccessAnimation from "@/assets/lottie/auth/congratulation-success.json";
import { Button } from "@/shared/ui/Button";
import { LottieAnimation, canShowLottie } from "@/shared/ui/LottieAnimation";
import { Icon } from "@/shared/ui/Icon";
import { TextField } from "@/shared/ui/TextField";
import { useSignInForm } from "@/features/auth/hooks/useSignInForm";
import { colors, componentRadius, palette, shadows } from "@/shared/ui/theme";

type HeroAnimation = {
  key: string;
  label: string;
  source: AnimationObject;
};

const HERO_ANIMATIONS: readonly HeroAnimation[] = [
  {
    key: "completed-tasks",
    label: "Completed task files animation",
    source: completedTaskFilesAnimation,
  },
  {
    key: "appointment-booking",
    label: "Task scheduling animation",
    source: appointmentBookingAnimation,
  },
  {
    key: "congratulation-success",
    label: "Team achievement animation",
    source: congratulationSuccessAnimation,
  },
];


export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [heroIndex, setHeroIndex] = useState(0);
  // The dots switch animations, so they go when the build has no Lottie and the fallback shows.
  const [isAnimated, setIsAnimated] = useState(canShowLottie);
  const [heroHeight, setHeroHeight] = useState(insets.top + 332);
  const activeHero = HERO_ANIMATIONS[heroIndex];
  const {
    control,
    errors,
    formError,
    isSigningIn,
    handleSubmit,
    handleForgotPassword,
  } = useSignInForm();

  const heroSpacerHeight = Math.max(240, heroHeight - 28);
  const cardMinHeight = Math.max(540, windowHeight - insets.top - 12);

  return (
    <View className="flex-1 bg-surface">
      <StatusBar style="light" />

      {/* Pinned hero behind the scrollable stack card */}
      <LinearGradient
        onLayout={(event) => {
          const measured = Math.round(event.nativeEvent.layout.height);
          if (measured > 0 && measured !== heroHeight) {
            setHeroHeight(measured);
          }
        }}
        colors={[palette.blue[500], palette.blue[700]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          paddingTop: insets.top + 16,
          paddingBottom: 60,
          paddingHorizontal: 24,
          overflow: "hidden",
        }}
      >
        {/* Decorative shapes */}
        <View className="absolute -right-16 -top-10 h-56 w-56 rounded-full bg-white/10" />
        <View className="absolute -left-10 bottom-4 h-32 w-32 rounded-full bg-white/10" />

        <View className="items-center">
          <View className="mb-2 items-center justify-center">
            <LottieAnimation
                key={activeHero.key}
                source={activeHero.source}
                autoPlay
                loop={false}
                resizeMode="contain"
                style={{ width: 256, height: 176 }}
                onAnimationFinish={(isCancelled) => {
                  if (!isCancelled) {
                    setHeroIndex((prev) => (prev + 1) % HERO_ANIMATIONS.length);
                  }
                }}
                onUnavailable={() => setIsAnimated(false)}
                fallback={
                  <View className="h-24 w-24 items-center justify-center rounded-full bg-white/15">
                    <Icon name="checkmark-done-circle-outline" size={48} color={palette.white} />
                  </View>
                }
              />
          </View>

          <Text className="text-hero font-bold tracking-tight text-white">
            Welcome back
          </Text>
          <Text className="mt-1 text-center text-body text-white/85">
            Sign in to manage your tasks and team
          </Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Transparent tap/dots window over the pinned hero */}
          <View style={{ height: heroSpacerHeight }} className="justify-end">
            <Pressable
              onPress={() => setHeroIndex((prev) => (prev + 1) % HERO_ANIMATIONS.length)}
              accessible
              accessibilityRole="image"
              accessibilityLabel={activeHero.label}
              className="flex-1"
            />
            {isAnimated ? (
              <View className="flex-row items-center justify-center gap-1.5 pb-3.5">
                {HERO_ANIMATIONS.map((item, idx) => (
                  <Pressable
                    key={item.key}
                    onPress={() => setHeroIndex(idx)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Show ${item.label}`}
                    className={`h-1.5 rounded-full ${idx === heroIndex ? "w-5 bg-white" : "w-1.5 bg-white/45"}`}
                  />
                ))}
              </View>
            ) : null}
          </View>

          {/* Form stack card — scrolls up over hero to top */}
          <View
            className="bg-surface px-6 pt-8"
            style={{
              borderTopLeftRadius: componentRadius.sheet,
              borderTopRightRadius: componentRadius.sheet,
              minHeight: cardMinHeight,
              paddingBottom: insets.bottom + 24,
              ...Platform.select(shadows.xl),
            }}
          >
            <View className="mb-1 flex-row items-center gap-2">
              <Icon name="log-in-outline" size={16} color={colors.brand} />
              <Text className="text-label font-semibold uppercase tracking-[1.5px] text-fg-soft">
                Account login
              </Text>
            </View>
            <Text className="mb-6 text-heading font-bold text-fg">
              Sign in to your workspace
            </Text>

            <View className="gap-4">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    autoCapitalize="none"
                    autoCorrect={false}
                    label="Email address"
                    icon="mail-outline"
                    placeholder="you@company.com"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoComplete="email"
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    autoCapitalize="none"
                    autoCorrect={false}
                    label="Password"
                    icon="lock-closed-outline"
                    placeholder="Enter your password"
                    isPassword
                    textContentType="password"
                    autoComplete="password"
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                  />
                )}
              />
            </View>

            <Pressable
              onPress={handleForgotPassword}
              hitSlop={8}
              accessibilityRole="button"
              className="mt-3 self-end py-1"
            >
              <Text className="text-caption font-semibold text-brand-strong">
                Forgot password?
              </Text>
            </Pressable>

            {formError ? (
              <View
                accessibilityRole="alert"
                className="mt-4 flex-row items-center gap-2.5 rounded-xl border border-error-border bg-error-subtle px-4 py-3"
              >
                <Icon name="alert-circle" size={18} color={colors.danger} />
                <Text className="flex-1 text-caption font-medium text-error">
                  {formError}
                </Text>
              </View>
            ) : null}

            <View className="mt-6">
              <Button
                label="Sign In"
                icon="arrow-forward"
                iconPosition="right"
                size="lg"
                isLoading={isSigningIn}
                onPress={handleSubmit}
              />
            </View>

            {/* Footer */}
            <View className="mt-auto items-center pt-10">
              <View className="flex-row items-center gap-1.5 rounded-full bg-field px-3.5 py-2">
                <Icon
                  name="shield-checkmark-outline"
                  size={14}
                  color={colors.textMuted}
                />
                <Text className="text-label font-medium text-fg-soft">
                  Secure access to your workspace
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
