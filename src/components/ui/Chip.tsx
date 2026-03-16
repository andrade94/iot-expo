import { Pressable, Text } from 'react-native';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  className?: string;
}

export function Chip({ label, selected, onPress, className }: ChipProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: selected ? colors.primary : colors.surface,
        borderColor: selected ? colors.primary : colors.border,
        borderWidth: selected ? 0 : 1,
      }}
      className={cn('px-4 py-2 rounded-full mr-2', className)}
    >
      <Text
        style={{ color: selected ? colors.textInverse : colors.text }}
        className="text-sm font-medium"
      >
        {label}
      </Text>
    </Pressable>
  );
}
