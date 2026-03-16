import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'default' | 'compact';
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
  variant = 'default',
}: EmptyStateProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  // Icon container styling based on theme
  const iconBgColor = isGlass
    ? isDark
      ? `${colors.primary}20`
      : `${colors.primary}15`
    : isDark
      ? `${colors.primary}20`
      : `${colors.primary}12`;

  const iconBorderColor = isGlass
    ? isDark
      ? `${colors.primary}30`
      : `${colors.primary}20`
    : 'transparent';

  const isCompact = variant === 'compact';
  const iconSize = isCompact ? 48 : 64;
  const iconInnerSize = isCompact ? 24 : 32;

  return (
    <View
      style={[styles.container, isCompact && styles.containerCompact]}
      accessibilityRole="summary"
    >
      {/* Icon container with themed styling */}
      <View
        style={[
          styles.iconContainer,
          {
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize / 2,
            backgroundColor: iconBgColor,
            borderWidth: isGlass ? 1 : 0,
            borderColor: iconBorderColor,
          },
        ]}
      >
        {/* Inner gradient for glass theme */}
        {isGlass && (
          <LinearGradient
            colors={
              isDark
                ? [`${colors.primary}15`, `${colors.primary}05`]
                : [`${colors.primary}20`, `${colors.primary}08`]
            }
            style={[StyleSheet.absoluteFill, { borderRadius: iconSize / 2 }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        )}
        <Icon name={icon} size={iconInnerSize} color={colors.primary} />
      </View>

      {/* Title */}
      <Text style={[styles.title, isCompact && styles.titleCompact, { color: colors.text }]}>
        {title}
      </Text>

      {/* Description */}
      {description && (
        <Text
          style={[
            styles.description,
            isCompact && styles.descriptionCompact,
            { color: colors.textSecondary },
          ]}
        >
          {description}
        </Text>
      )}

      {/* Action button */}
      {actionLabel && onAction && (
        <View style={styles.actionContainer}>
          <Button
            label={actionLabel}
            size={isCompact ? 'sm' : 'default'}
            variant="outline"
            onPress={onAction}
          />
        </View>
      )}
    </View>
  );
}

// Illustration-based empty state for more visual impact
export function EmptyStateIllustration({
  illustration,
  title,
  description,
  actionLabel,
  onAction,
}: {
  illustration: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <View style={styles.container} accessibilityRole="summary">
      <View style={styles.illustrationContainer}>{illustration}</View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      {description && (
        <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
      )}

      {actionLabel && onAction && (
        <View style={styles.actionContainer}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  containerCompact: {
    paddingVertical: 24,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  illustrationContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  titleCompact: {
    fontSize: 16,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  descriptionCompact: {
    fontSize: 13,
    maxWidth: 240,
  },
  actionContainer: {
    marginTop: 24,
  },
});
