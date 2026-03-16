import { useRef } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { haptics } from '@/src/utils/haptics';

export interface SwipeAction {
  icon: IconName;
  label?: string;
  color: string;
  onPress: () => void;
}

export interface SwipeableRowProps {
  children: React.ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  actionWidth?: number;
}

export function SwipeableRow({
  children,
  leftActions = [],
  rightActions = [],
  onSwipeLeft,
  onSwipeRight,
  actionWidth = 80,
}: SwipeableRowProps) {
  const { config } = useDesignTheme();
  const swipeableRef = useRef<Swipeable>(null);

  const renderLeftActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    if (leftActions.length === 0) return null;

    return (
      <View style={styles.actionsContainer}>
        {leftActions.map((action, index) => {
          const trans = dragX.interpolate({
            inputRange: [0, actionWidth * (index + 1)],
            outputRange: [-actionWidth, 0],
            extrapolate: 'clamp',
          });

          const scale = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.8, 1],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.action,
                {
                  width: actionWidth,
                  backgroundColor: action.color,
                  transform: [{ translateX: trans }, { scale }],
                },
              ]}
            >
              <Pressable
                onPress={() => {
                  haptics.press();
                  action.onPress();
                  swipeableRef.current?.close();
                }}
                style={styles.actionButton}
              >
                <Icon name={action.icon} size={24} color="#fff" />
                {action.label && <Text style={styles.actionLabel}>{action.label}</Text>}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    );
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    if (rightActions.length === 0) return null;

    return (
      <View style={[styles.actionsContainer, styles.rightActionsContainer]}>
        {rightActions.map((action, index) => {
          const trans = dragX.interpolate({
            inputRange: [-actionWidth * (rightActions.length - index), 0],
            outputRange: [0, actionWidth],
            extrapolate: 'clamp',
          });

          const scale = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.8, 1],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.action,
                {
                  width: actionWidth,
                  backgroundColor: action.color,
                  transform: [{ translateX: trans }, { scale }],
                },
              ]}
            >
              <Pressable
                onPress={() => {
                  haptics.press();
                  action.onPress();
                  swipeableRef.current?.close();
                }}
                style={styles.actionButton}
              >
                <Icon name={action.icon} size={24} color="#fff" />
                {action.label && <Text style={styles.actionLabel}>{action.label}</Text>}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    );
  };

  const handleSwipeableOpen = (direction: 'left' | 'right') => {
    haptics.tap();
    if (direction === 'left' && onSwipeLeft) {
      onSwipeLeft();
    } else if (direction === 'right' && onSwipeRight) {
      onSwipeRight();
    }
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={leftActions.length > 0 ? renderLeftActions : undefined}
      renderRightActions={rightActions.length > 0 ? renderRightActions : undefined}
      onSwipeableOpen={handleSwipeableOpen}
      friction={2}
      overshootLeft={false}
      overshootRight={false}
      leftThreshold={actionWidth}
      rightThreshold={actionWidth}
    >
      <View style={[styles.content, { backgroundColor: config.colors.background }]}>
        {children}
      </View>
    </Swipeable>
  );
}

// Wrapper component with GestureHandlerRootView
export function SwipeableList({ children }: { children: React.ReactNode }) {
  return <GestureHandlerRootView style={styles.list}>{children}</GestureHandlerRootView>;
}

// Pre-built delete action
export const deleteAction = (onDelete: () => void): SwipeAction => ({
  icon: 'delete',
  label: 'Delete',
  color: '#ef4444',
  onPress: onDelete,
});

// Pre-built archive action
export const archiveAction = (onArchive: () => void): SwipeAction => ({
  icon: 'archive',
  label: 'Archive',
  color: '#6366f1',
  onPress: onArchive,
});

// Pre-built edit action
export const editAction = (onEdit: () => void): SwipeAction => ({
  icon: 'edit',
  color: '#0ea5e9',
  onPress: onEdit,
});

// Pre-built share action
export const shareAction = (onShare: () => void): SwipeAction => ({
  icon: 'share',
  color: '#10b981',
  onPress: onShare,
});

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    overflow: 'hidden',
  },
  actionsContainer: {
    flexDirection: 'row',
  },
  rightActionsContainer: {
    justifyContent: 'flex-end',
  },
  action: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  actionLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
