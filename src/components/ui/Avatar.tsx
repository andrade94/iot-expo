import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { cn } from '@/src/lib/cn';
import { getInitials } from '@/src/utils/string';
import useDesignTheme from '@/src/hooks/useDesignTheme';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-lg',
  xl: 'text-2xl',
};

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  if (src) {
    return (
      <Image
        source={{ uri: src }}
        className={cn('rounded-full', sizeMap[size], className)}
        contentFit="cover"
        transition={200}
      />
    );
  }

  // Background adapts to style and color mode
  const avatarBg = isGlass
    ? isDark
      ? 'rgba(14, 165, 233, 0.2)'
      : 'rgba(14, 165, 233, 0.15)'
    : isDark
      ? 'rgba(20, 184, 166, 0.2)'
      : '#ccfbf1';

  return (
    <View
      style={{
        backgroundColor: avatarBg,
      }}
      className={cn('rounded-full items-center justify-center', sizeMap[size], className)}
    >
      <Text style={{ color: colors.primary }} className={cn('font-bold', textSizeMap[size])}>
        {getInitials(name)}
      </Text>
    </View>
  );
}
