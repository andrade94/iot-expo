import React from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  FadeOutUp,
  SlideInDown,
  SlideInUp,
  SlideInRight,
  SlideInLeft,
  SlideOutDown,
  SlideOutUp,
  SlideOutRight,
  SlideOutLeft,
  ZoomIn,
  ZoomOut,
  type AnimatedStyle,
  type EntryExitAnimationFunction,
} from 'react-native-reanimated';

type AnimationPreset =
  | 'fade'
  | 'fadeUp'
  | 'fadeDown'
  | 'slideUp'
  | 'slideDown'
  | 'slideRight'
  | 'slideLeft'
  | 'zoom'
  | 'none';

interface AnimatedPresenceProps {
  children: React.ReactNode;
  visible: boolean;
  preset?: AnimationPreset;
  duration?: number;
  delay?: number;
  style?: ViewStyle;
  className?: string;
}

const enterAnimations: Record<AnimationPreset, typeof FadeIn | null> = {
  fade: FadeIn,
  fadeUp: FadeInUp,
  fadeDown: FadeInDown,
  slideUp: SlideInUp,
  slideDown: SlideInDown,
  slideRight: SlideInRight,
  slideLeft: SlideInLeft,
  zoom: ZoomIn,
  none: null,
};

const exitAnimations: Record<AnimationPreset, typeof FadeOut | null> = {
  fade: FadeOut,
  fadeUp: FadeOutUp,
  fadeDown: FadeOutDown,
  slideUp: SlideOutUp,
  slideDown: SlideOutDown,
  slideRight: SlideOutRight,
  slideLeft: SlideOutLeft,
  zoom: ZoomOut,
  none: null,
};

/**
 * AnimatedPresence - Declarative mount/unmount animations
 *
 * Wraps content with Reanimated entering/exiting animations.
 * Use `visible` to control mount/unmount with smooth transitions.
 *
 * @example
 * <AnimatedPresence visible={showBanner} preset="fadeDown">
 *   <Banner message="Hello!" />
 * </AnimatedPresence>
 */
export function AnimatedPresence({
  children,
  visible,
  preset = 'fade',
  duration = 300,
  delay = 0,
  style,
  className,
}: AnimatedPresenceProps) {
  if (!visible) return null;

  const entering = enterAnimations[preset];
  const exiting = exitAnimations[preset];

  const enteringAnimation = entering?.duration(duration).delay(delay);
  const exitingAnimation = exiting?.duration(duration);

  return (
    <Animated.View
      entering={enteringAnimation}
      exiting={exitingAnimation}
      style={style}
      className={className}
    >
      {children}
    </Animated.View>
  );
}

/**
 * StaggeredList - Renders children with staggered entry animations
 *
 * @example
 * <StaggeredList stagger={80} preset="fadeUp">
 *   {items.map(item => <Card key={item.id} {...item} />)}
 * </StaggeredList>
 */
export function StaggeredList({
  children,
  stagger = 60,
  preset = 'fadeUp',
  duration = 350,
  style,
  className,
}: {
  children: React.ReactNode;
  stagger?: number;
  preset?: AnimationPreset;
  duration?: number;
  style?: ViewStyle;
  className?: string;
}) {
  const entering = enterAnimations[preset];

  return (
    <View style={style} className={className}>
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) return child;

        const enteringAnimation = entering?.duration(duration).delay(index * stagger);

        return (
          <Animated.View entering={enteringAnimation} key={child.key ?? index}>
            {child}
          </Animated.View>
        );
      })}
    </View>
  );
}
