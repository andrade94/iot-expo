import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

export interface UpdateBannerProps {
  onUpdate: () => void;
  onDismiss: () => void;
  isDownloading?: boolean;
}

/**
 * Banner component shown when an OTA update is available.
 */
export function UpdateBanner({ onUpdate, onDismiss, isDownloading }: UpdateBannerProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const { t } = useTranslation('common');

  return (
    <View
      style={{
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <Icon name="system-update" size={20} color="#FFFFFF" />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 14 }}>
          {t('updateAvailable')}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>
          {t('updateMessage')}
        </Text>
      </View>
      {isDownloading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={onDismiss}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{t('updateLater')}</Text>
          </Pressable>
          <Pressable
            onPress={onUpdate}
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 13 }}>
              {t('updateNow')}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
