import LottieView, { type LottieViewProps } from "lottie-react-native";
import { Component, type ReactNode } from "react";

/**
 * Set once the native view has failed to render (a dev client built before `lottie-react-native`
 * was added), so later animations go straight to their fallback instead of failing again.
 */
let isNativeLottieMissing = false;

type BoundaryProps = { fallback: ReactNode; onUnavailable?: () => void; children: ReactNode };

class LottieBoundary extends Component<BoundaryProps, { hasFailed: boolean }> {
  state = { hasFailed: isNativeLottieMissing };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  componentDidCatch(error: Error) {
    isNativeLottieMissing = true;
    if (__DEV__) {
      console.warn(`Lottie couldn't render, showing the fallback. Rebuild the dev client to include it. (${error.message})`);
    }
    this.props.onUnavailable?.();
  }

  render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children;
  }
}

type LottieAnimationProps = LottieViewProps & {
  /** Shown when this build has no native Lottie view. */
  fallback: ReactNode;
  /** Called once when the fallback takes over, e.g. to hide controls that only make sense animated. */
  onUnavailable?: () => void;
};

/**
 * A Lottie animation that just tries to render, rather than guessing up front whether the native
 * view exists (that check answers differently per platform under the New Architecture, which hid
 * the animations on Android). Falls back only when rendering really fails.
 */
export function LottieAnimation({ fallback, onUnavailable, ...lottieProps }: LottieAnimationProps) {
  if (isNativeLottieMissing) return <>{fallback}</>;
  return (
    <LottieBoundary fallback={fallback} onUnavailable={onUnavailable}>
      <LottieView {...lottieProps} />
    </LottieBoundary>
  );
}

/** True until an animation has failed to render in this build. */
export function canShowLottie(): boolean {
  return !isNativeLottieMissing;
}
