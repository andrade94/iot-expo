import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, LayoutAnimation, UIManager } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { Icon, type IconName } from './Icon';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

// Enable LayoutAnimation for Android
if (process.env.EXPO_OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface AccordionItemProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function AccordionItem({
  title,
  subtitle,
  icon,
  children,
  defaultExpanded = false,
  disabled = false,
  accessibilityLabel,
}: AccordionItemProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotateAnim = useSharedValue(defaultExpanded ? 1 : 0);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);

    rotateAnim.value = withSpring(expanded ? 0 : 1, {
      damping: 15,
      stiffness: 200,
    });
  }, [disabled, expanded, rotateAnim]);

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(rotateAnim.value, [0, 1], [0, 180])}deg` }],
  }));

  const headerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const headerBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  return (
    <View style={styles.item}>
      <Pressable
        onPress={handleToggle}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityState={{ expanded }}
        style={({ pressed }) => [
          styles.header,
          {
            backgroundColor: pressed
              ? isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.03)'
              : headerBg,
            borderColor: headerBorder,
            borderRadius: spacing.cardRadius,
            borderBottomLeftRadius: expanded ? 0 : spacing.cardRadius,
            borderBottomRightRadius: expanded ? 0 : spacing.cardRadius,
          },
          disabled && styles.disabled,
        ]}
      >
        {icon && (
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
            <Icon name={icon} size={20} color={colors.primary} />
          </View>
        )}

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>

        <Animated.View style={animatedChevronStyle}>
          <Icon name="keyboard-arrow-down" size={24} color={colors.textMuted} />
        </Animated.View>
      </Pressable>

      {expanded && (
        <View
          style={[
            styles.content,
            {
              backgroundColor: headerBg,
              borderColor: headerBorder,
              borderTopWidth: 0,
              borderBottomLeftRadius: spacing.cardRadius,
              borderBottomRightRadius: spacing.cardRadius,
            },
          ]}
        >
          {children}
        </View>
      )}
    </View>
  );
}

// Accordion Group (only one item expanded at a time)
export interface AccordionGroupProps {
  children: React.ReactElement<AccordionItemProps>[];
  allowMultiple?: boolean;
}

export function AccordionGroup({ children, allowMultiple = false }: AccordionGroupProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [expandedIndices, setExpandedIndices] = useState<number[]>([]);

  const handleToggle = (index: number) => {
    if (allowMultiple) {
      setExpandedIndices((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
      );
    } else {
      setExpandedIndex((prev) => (prev === index ? null : index));
    }
  };

  return (
    <View style={styles.group}>
      {children.map((child, index) => (
        <ControlledAccordionItem
          key={index}
          {...child.props}
          expanded={allowMultiple ? expandedIndices.includes(index) : expandedIndex === index}
          onToggle={() => handleToggle(index)}
        />
      ))}
    </View>
  );
}

// Controlled version for AccordionGroup
interface ControlledAccordionItemProps extends Omit<AccordionItemProps, 'defaultExpanded'> {
  expanded: boolean;
  onToggle: () => void;
}

function ControlledAccordionItem({
  title,
  subtitle,
  icon,
  children,
  expanded,
  onToggle,
  disabled = false,
  accessibilityLabel,
}: ControlledAccordionItemProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const rotateAnim = useSharedValue(expanded ? 1 : 0);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    rotateAnim.value = withSpring(expanded ? 0 : 1, {
      damping: 15,
      stiffness: 200,
    });

    onToggle();
  }, [disabled, expanded, rotateAnim, onToggle]);

  // Sync animation with expanded state
  rotateAnim.value = withSpring(expanded ? 1 : 0, {
    damping: 15,
    stiffness: 200,
  });

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(rotateAnim.value, [0, 1], [0, 180])}deg` }],
  }));

  const headerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const headerBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  return (
    <View style={styles.item}>
      <Pressable
        onPress={handleToggle}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityState={{ expanded }}
        style={({ pressed }) => [
          styles.header,
          {
            backgroundColor: pressed
              ? isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.03)'
              : headerBg,
            borderColor: headerBorder,
            borderRadius: spacing.cardRadius,
            borderBottomLeftRadius: expanded ? 0 : spacing.cardRadius,
            borderBottomRightRadius: expanded ? 0 : spacing.cardRadius,
          },
          disabled && styles.disabled,
        ]}
      >
        {icon && (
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
            <Icon name={icon} size={20} color={colors.primary} />
          </View>
        )}

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>

        <Animated.View style={animatedChevronStyle}>
          <Icon name="keyboard-arrow-down" size={24} color={colors.textMuted} />
        </Animated.View>
      </Pressable>

      {expanded && (
        <View
          style={[
            styles.content,
            {
              backgroundColor: headerBg,
              borderColor: headerBorder,
              borderTopWidth: 0,
              borderBottomLeftRadius: spacing.cardRadius,
              borderBottomRightRadius: spacing.cardRadius,
            },
          ]}
        >
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  item: {
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  headerText: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  content: {
    padding: 16,
    paddingTop: 12,
    borderWidth: 1,
  },
});
