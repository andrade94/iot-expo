import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Avatar, Icon } from '@/src/components/ui';
import type { IconName } from '@/src/components/ui/Icon';
import { haptics } from '@/src/utils/haptics';

export interface ScreenHeaderProps {
  // For personalized headers (Home)
  variant?: 'greeting' | 'title' | 'profile';
  userName?: string;
  userAvatar?: string;

  // For title headers (Explore, Settings)
  title?: string;
  subtitle?: string;

  // Optional actions
  leftAction?: {
    icon: IconName;
    onPress: () => void;
  };
  rightAction?: {
    icon: IconName;
    onPress: () => void;
    badge?: number;
  };

  // Additional content below header
  children?: React.ReactNode;
}

function getTimeBasedGreeting(): {
  greeting: string;
  icon: IconName;
  period: 'morning' | 'afternoon' | 'evening' | 'night';
} {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return { greeting: 'Good morning', icon: 'light-mode', period: 'morning' };
  } else if (hour >= 12 && hour < 17) {
    return { greeting: 'Good afternoon', icon: 'light-mode', period: 'afternoon' };
  } else if (hour >= 17 && hour < 21) {
    return { greeting: 'Good evening', icon: 'nights-stay', period: 'evening' };
  } else {
    return { greeting: 'Good night', icon: 'dark-mode', period: 'night' };
  }
}

export function ScreenHeader({
  variant = 'title',
  userName,
  userAvatar,
  title,
  subtitle,
  leftAction,
  rightAction,
  children,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const timeInfo = getTimeBasedGreeting();
  const firstName = userName?.split(' ')[0] ?? 'there';

  const handleActionPress = (action: () => void) => {
    haptics.tap();
    action();
  };

  // Accent color based on time of day
  const getAccentGradient = () => {
    if (isGlass) {
      switch (timeInfo.period) {
        case 'morning':
          return ['rgba(251, 191, 36, 0.15)', 'rgba(251, 191, 36, 0)'];
        case 'afternoon':
          return ['rgba(14, 165, 233, 0.15)', 'rgba(14, 165, 233, 0)'];
        case 'evening':
          return ['rgba(249, 115, 22, 0.15)', 'rgba(249, 115, 22, 0)'];
        default:
          return ['rgba(139, 92, 246, 0.15)', 'rgba(139, 92, 246, 0)'];
      }
    }
    return ['transparent', 'transparent'];
  };

  const renderGreetingHeader = () => (
    <Animated.View entering={FadeInDown.duration(500).springify()} style={styles.greetingContainer}>
      <View style={styles.greetingLeft}>
        {/* Time indicator dot */}
        <View
          style={[
            styles.timeIndicator,
            {
              backgroundColor:
                timeInfo.period === 'morning' || timeInfo.period === 'afternoon'
                  ? '#fbbf24'
                  : '#8b5cf6',
              boxShadow: `0 0 12px ${timeInfo.period === 'morning' || timeInfo.period === 'afternoon' ? 'rgba(251, 191, 36, 0.5)' : 'rgba(139, 92, 246, 0.5)'}`,
            },
          ]}
        />

        <View style={styles.greetingText}>
          <View style={styles.greetingRow}>
            <Text style={[styles.greetingLabel, { color: colors.textMuted }]}>
              {timeInfo.greeting}
            </Text>
            <Icon name={timeInfo.icon} size={14} color={colors.textMuted} />
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>{firstName}</Text>
        </View>
      </View>

      <View style={styles.greetingRight}>
        {rightAction && (
          <Pressable
            onPress={() => handleActionPress(rightAction.onPress)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: isGlass
                  ? isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.05)'
                  : colors.surface,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Icon name={rightAction.icon} size={20} color={colors.textSecondary} />
            {rightAction.badge && rightAction.badge > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.error }]}>
                <Text style={styles.badgeText}>
                  {rightAction.badge > 9 ? '9+' : rightAction.badge}
                </Text>
              </View>
            )}
          </Pressable>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.avatarContainer,
            {
              opacity: pressed ? 0.8 : 1,
              borderColor: isGlass
                ? isDark
                  ? 'rgba(255,255,255,0.15)'
                  : 'rgba(0,0,0,0.1)'
                : colors.border,
            },
          ]}
        >
          <Avatar name={userName} size="md" />
          {/* Online status dot */}
          <View style={[styles.statusDot, { backgroundColor: '#22c55e' }]} />
        </Pressable>
      </View>
    </Animated.View>
  );

  const renderTitleHeader = () => (
    <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.titleContainer}>
      <View style={styles.titleLeft}>
        {leftAction && (
          <Pressable
            onPress={() => handleActionPress(leftAction.onPress)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: isGlass
                  ? isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.05)'
                  : colors.surface,
                opacity: pressed ? 0.7 : 1,
                marginRight: 12,
              },
            ]}
          >
            <Icon name={leftAction.icon} size={20} color={colors.textSecondary} />
          </Pressable>
        )}

        <View>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          )}
        </View>
      </View>

      {rightAction && (
        <Pressable
          onPress={() => handleActionPress(rightAction.onPress)}
          style={({ pressed }) => [
            styles.actionButton,
            {
              backgroundColor: isGlass
                ? isDark
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(0,0,0,0.05)'
                : colors.surface,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Icon name={rightAction.icon} size={20} color={colors.textSecondary} />
        </Pressable>
      )}
    </Animated.View>
  );

  const renderProfileHeader = () => (
    <Animated.View entering={FadeInDown.duration(500).springify()} style={styles.profileContainer}>
      <View style={styles.profileAvatarWrapper}>
        <View
          style={[
            styles.profileAvatarRing,
            {
              borderColor: colors.primary,
              boxShadow: `0 0 20px ${colors.primary}40`,
            },
          ]}
        >
          <Avatar name={userName} size="xl" />
        </View>
        <View style={[styles.profileStatusDot, { backgroundColor: '#22c55e' }]} />
      </View>

      <Text style={[styles.profileName, { color: colors.text }]}>{userName}</Text>

      {subtitle && (
        <Text style={[styles.profileSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      )}
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Ambient glow for glass theme */}
      {isGlass && variant === 'greeting' && (
        <LinearGradient
          colors={getAccentGradient() as [string, string]}
          style={styles.ambientGlow}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      )}

      <View style={styles.content}>
        {variant === 'greeting' && renderGreetingHeader()}
        {variant === 'title' && renderTitleHeader()}
        {variant === 'profile' && renderProfileHeader()}

        {children && <View style={styles.childrenContainer}>{children}</View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    pointerEvents: 'none',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },

  // Greeting variant styles
  greetingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  greetingText: {
    gap: 2,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greetingLabel: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  greetingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  avatarContainer: {
    borderRadius: 24,
    borderWidth: 2,
    padding: 2,
    position: 'relative',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#030712',
  },

  // Title variant styles
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
    letterSpacing: 0.1,
  },
  childrenContainer: {
    marginTop: 16,
  },

  // Profile variant styles
  profileContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  profileAvatarWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  profileAvatarRing: {
    borderRadius: 56,
    borderWidth: 3,
    padding: 4,
  },
  profileStatusDot: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#030712',
  },
  profileName: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  profileSubtitle: {
    fontSize: 15,
    marginTop: 4,
  },
});

export default ScreenHeader;
