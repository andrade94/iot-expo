import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

export interface DimensionsState {
  window: ScaledSize;
  screen: ScaledSize;
  isPortrait: boolean;
  isLandscape: boolean;
  isSmallDevice: boolean;
  isMediumDevice: boolean;
  isLargeDevice: boolean;
}

// Breakpoints for device sizes
const SMALL_DEVICE_WIDTH = 375; // iPhone SE, small Android
const LARGE_DEVICE_WIDTH = 428; // iPhone Pro Max, large Android

/**
 * Track device dimensions and orientation
 * Automatically updates when dimensions change (rotation, split view, etc.)
 */
export function useDimensions(): DimensionsState {
  const [dimensions, setDimensions] = useState<DimensionsState>(() => {
    const window = Dimensions.get('window');
    const screen = Dimensions.get('screen');
    return computeDimensionsState(window, screen);
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window, screen }) => {
      setDimensions(computeDimensionsState(window, screen));
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return dimensions;
}

function computeDimensionsState(window: ScaledSize, screen: ScaledSize): DimensionsState {
  const { width, height } = window;
  const isPortrait = height >= width;

  return {
    window,
    screen,
    isPortrait,
    isLandscape: !isPortrait,
    isSmallDevice: width <= SMALL_DEVICE_WIDTH,
    isMediumDevice: width > SMALL_DEVICE_WIDTH && width < LARGE_DEVICE_WIDTH,
    isLargeDevice: width >= LARGE_DEVICE_WIDTH,
  };
}

/**
 * Get responsive value based on device size
 * Similar to CSS media queries
 */
export function useResponsiveValue<T>(values: { small: T; medium?: T; large?: T }): T {
  const { isSmallDevice, isLargeDevice } = useDimensions();

  if (isSmallDevice) {
    return values.small;
  }

  if (isLargeDevice && values.large !== undefined) {
    return values.large;
  }

  return values.medium ?? values.small;
}

/**
 * Calculate responsive sizing based on screen width
 * Useful for responsive font sizes, spacing, etc.
 */
export function useResponsiveSize() {
  const { window } = useDimensions();
  const baseWidth = 375; // iPhone design base

  // Scale factor based on screen width
  const scale = window.width / baseWidth;
  const moderateScale = (size: number, factor: number = 0.5) => size + (scale - 1) * size * factor;

  return {
    /** Scale size proportionally to screen width */
    scale: (size: number) => Math.round(size * scale),
    /** Scale size with a moderate factor (less aggressive) */
    moderateScale: (size: number, factor?: number) => Math.round(moderateScale(size, factor)),
    /** Get a percentage of screen width */
    widthPercent: (percent: number) => (window.width * percent) / 100,
    /** Get a percentage of screen height */
    heightPercent: (percent: number) => (window.height * percent) / 100,
  };
}

export default useDimensions;
