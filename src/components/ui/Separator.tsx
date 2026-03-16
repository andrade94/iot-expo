import { View } from 'react-native';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Separator({ orientation = 'horizontal', className }: SeparatorProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <View
      style={{ backgroundColor: colors.border }}
      className={cn(
        orientation === 'horizontal' ? 'h-px w-full my-4' : 'w-px h-full mx-4',
        className,
      )}
    />
  );
}
