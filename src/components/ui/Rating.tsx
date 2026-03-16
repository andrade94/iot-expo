import { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from './Icon';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  allowHalf?: boolean;
  readonly?: boolean;
  showValue?: boolean;
  label?: string;
  color?: string;
}

export function Rating({
  value,
  onChange,
  maxStars = 5,
  size = 'md',
  allowHalf = false,
  readonly = false,
  showValue = false,
  label,
  color,
}: RatingProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const sizes = {
    sm: { star: 20, gap: 4, fontSize: 12 },
    md: { star: 28, gap: 6, fontSize: 14 },
    lg: { star: 36, gap: 8, fontSize: 16 },
  };

  const currentSize = sizes[size];
  const starColor = color || (config.style === 'glass' ? '#FBBF24' : '#F59E0B');
  const emptyColor = config.isDark ? 'rgba(255,255,255,0.2)' : '#E5E7EB';

  const handlePress = useCallback(
    (index: number, isHalf: boolean = false) => {
      if (readonly || !onChange) return;

      const newValue = allowHalf && isHalf ? index + 0.5 : index + 1;
      onChange(newValue);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    [readonly, onChange, allowHalf],
  );

  const renderStar = (index: number) => {
    const filled = value >= index + 1;
    const halfFilled = allowHalf && value >= index + 0.5 && value < index + 1;

    return (
      <Pressable
        key={index}
        onPress={() => handlePress(index)}
        disabled={readonly}
        style={styles.starContainer}
      >
        <View style={{ width: currentSize.star, height: currentSize.star }}>
          {/* Empty star background */}
          <Icon name="star" size={currentSize.star} color={emptyColor} style={styles.star} />

          {/* Filled star overlay */}
          {(filled || halfFilled) && (
            <View style={[styles.filledOverlay, { width: halfFilled ? '50%' : '100%' }]}>
              <Icon name="star" size={currentSize.star} color={starColor} />
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <View
      style={styles.container}
      accessibilityRole="adjustable"
      accessibilityLabel={
        label ? `${label}, ${value} out of ${maxStars}` : `Rating: ${value} out of ${maxStars}`
      }
      accessibilityValue={{ min: 0, max: maxStars, now: Math.round(value) }}
    >
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <View style={[styles.starsRow, { gap: currentSize.gap }]}>
        <View style={[styles.stars, { gap: currentSize.gap }]}>
          {Array(maxStars)
            .fill(0)
            .map((_, i) => renderStar(i))}
        </View>
        {showValue && (
          <Text
            style={[
              styles.valueText,
              { color: colors.textSecondary, fontSize: currentSize.fontSize },
            ]}
          >
            {value.toFixed(allowHalf ? 1 : 0)}
          </Text>
        )}
      </View>
    </View>
  );
}

// Display-only rating with review count
export interface RatingDisplayProps {
  value: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export function RatingDisplay({
  value,
  reviewCount,
  size = 'sm',
  showValue = true,
}: RatingDisplayProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const sizes = {
    sm: { star: 14, fontSize: 12 },
    md: { star: 18, fontSize: 14 },
    lg: { star: 22, fontSize: 16 },
  };

  const currentSize = sizes[size];
  const starColor = config.style === 'glass' ? '#FBBF24' : '#F59E0B';

  return (
    <View
      style={styles.displayContainer}
      accessibilityRole="adjustable"
      accessibilityLabel={`Rating: ${value.toFixed(1)} out of 5${reviewCount !== undefined ? `, ${reviewCount.toLocaleString()} reviews` : ''}`}
      accessibilityValue={{ min: 0, max: 5, now: Math.round(value) }}
    >
      <Icon name="star" size={currentSize.star} color={starColor} />
      {showValue && (
        <Text style={[styles.displayValue, { color: colors.text, fontSize: currentSize.fontSize }]}>
          {value.toFixed(1)}
        </Text>
      )}
      {reviewCount !== undefined && (
        <Text
          style={[
            styles.reviewCount,
            { color: colors.textMuted, fontSize: currentSize.fontSize - 2 },
          ]}
        >
          ({reviewCount.toLocaleString()})
        </Text>
      )}
    </View>
  );
}

// Emoji-based rating (e.g., for feedback)
export interface EmojiRatingProps {
  value: number | null;
  onChange: (value: number) => void;
  options?: { value: number; emoji: string; label: string }[];
  label?: string;
}

const DEFAULT_EMOJI_OPTIONS = [
  { value: 1, emoji: '😞', label: 'Poor' },
  { value: 2, emoji: '😕', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '😍', label: 'Great' },
];

export function EmojiRating({
  value,
  onChange,
  options = DEFAULT_EMOJI_OPTIONS,
  label,
}: EmojiRatingProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const handlePress = (optionValue: number) => {
    onChange(optionValue);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <View
      style={styles.container}
      accessibilityRole="adjustable"
      accessibilityLabel={
        label
          ? `${label}, ${value !== null ? `selected ${value}` : 'no selection'}`
          : `Emoji rating${value !== null ? `, selected ${value}` : ''}`
      }
    >
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <View style={styles.emojiRow}>
        {options.map((option) => {
          const isSelected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => handlePress(option.value)}
              style={[
                styles.emojiOption,
                {
                  backgroundColor: isSelected
                    ? isGlass
                      ? isDark
                        ? 'rgba(255,255,255,0.1)'
                        : 'rgba(15,23,42,0.08)'
                      : isDark
                        ? 'rgba(255,255,255,0.15)'
                        : '#f5f5f5'
                    : 'transparent',
                  borderColor: isSelected ? colors.primary : 'transparent',
                  borderRadius: spacing.buttonRadius,
                },
              ]}
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={styles.emoji}>{option.emoji}</Text>
              <Text
                style={[
                  styles.emojiLabel,
                  {
                    color: isSelected ? colors.primary : colors.textMuted,
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
  },
  starContainer: {
    padding: 2,
  },
  star: {
    position: 'absolute',
  },
  filledOverlay: {
    overflow: 'hidden',
    position: 'absolute',
  },
  valueText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  displayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  displayValue: {
    fontWeight: '600',
  },
  reviewCount: {},
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emojiOption: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 2,
    flex: 1,
  },
  emoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  emojiLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
});
