import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  leftIcon?: IconName;
  leftContent?: React.ReactNode;
  rightIcon?: IconName;
  rightContent?: React.ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  selected?: boolean;
  compact?: boolean;
}

export function ListItem({
  title,
  subtitle,
  leftIcon,
  leftContent,
  rightIcon,
  rightContent,
  showChevron = false,
  onPress,
  disabled = false,
  destructive = false,
  selected = false,
  compact = false,
}: ListItemProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const handlePress = () => {
    if (disabled || !onPress) return;
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const titleColor = destructive ? colors.error : colors.text;
  const iconColor = destructive ? colors.error : leftIcon ? colors.textSecondary : colors.primary;

  const pressedBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const selectedBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.05)'
    : isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(0,0,0,0.05)';

  const Container = onPress ? Pressable : View;
  const containerProps = onPress
    ? {
        onPress: handlePress,
        disabled,
        style: ({ pressed }: { pressed: boolean }) => [
          styles.container,
          compact && styles.compact,
          { backgroundColor: pressed ? pressedBg : selected ? selectedBg : 'transparent' },
          disabled && styles.disabled,
        ],
      }
    : {
        style: [
          styles.container,
          compact && styles.compact,
          selected && { backgroundColor: selectedBg },
        ],
      };

  return (
    <Container {...(containerProps as any)}>
      {/* Left content */}
      {(leftIcon || leftContent) && (
        <View style={styles.left}>
          {leftContent || (
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: isGlass
                    ? isDark
                      ? `${colors.primary}20`
                      : `${colors.primary}15`
                    : isDark
                      ? `${colors.primary}20`
                      : `${colors.primary}12`,
                },
              ]}
            >
              <Icon name={leftIcon!} size={20} color={iconColor} />
            </View>
          )}
        </View>
      )}

      {/* Text content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: titleColor }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right content */}
      {(rightIcon || rightContent || showChevron) && (
        <View style={styles.right}>
          {rightContent}
          {rightIcon && <Icon name={rightIcon} size={20} color={colors.textMuted} />}
          {showChevron && !rightIcon && !rightContent && (
            <Icon name="chevron-right" size={24} color={colors.textMuted} />
          )}
        </View>
      )}
    </Container>
  );
}

// List Item with Switch
export interface ListItemSwitchProps {
  title: string;
  subtitle?: string;
  leftIcon?: IconName;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function ListItemSwitch({
  title,
  subtitle,
  leftIcon,
  value,
  onValueChange,
  disabled = false,
}: ListItemSwitchProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const handlePress = () => {
    if (disabled) return;
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onValueChange(!value);
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[styles.container, disabled && styles.disabled]}
    >
      {leftIcon && (
        <View style={styles.left}>
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: isGlass
                  ? isDark
                    ? `${colors.primary}20`
                    : `${colors.primary}15`
                  : isDark
                    ? `${colors.primary}20`
                    : `${colors.primary}12`,
              },
            ]}
          >
            <Icon name={leftIcon} size={20} color={colors.primary} />
          </View>
        </View>
      )}

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {subtitle}
          </Text>
        )}
      </View>

      <View style={styles.right}>
        <View
          style={[
            styles.switch,
            {
              backgroundColor: value
                ? colors.primary
                : isDark
                  ? 'rgba(255,255,255,0.2)'
                  : '#e5e5e5',
            },
          ]}
        >
          <View
            style={[
              styles.switchThumb,
              {
                backgroundColor: '#fff',
                transform: [{ translateX: value ? 18 : 2 }],
              },
            ]}
          />
        </View>
      </View>
    </Pressable>
  );
}

// Section Header
export function ListSectionHeader({ title }: { title: string }) {
  const { config } = useDesignTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: config.colors.textMuted }]}>{title}</Text>
    </View>
  );
}

// Separator
export function ListSeparator() {
  const { config } = useDesignTheme();
  return (
    <View
      style={[
        styles.separator,
        {
          backgroundColor: config.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  compact: {
    paddingVertical: 10,
    minHeight: 44,
  },
  disabled: {
    opacity: 0.5,
  },
  left: {
    marginRight: 14,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.15)',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  separator: {
    height: 1,
    marginLeft: 66,
  },
});
