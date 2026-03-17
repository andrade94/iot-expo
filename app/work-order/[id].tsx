import { View, Text, ScrollView, TextInput, Alert as RNAlert, ActivityIndicator, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Button, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { ROUTES } from '@/src/constants/routes';
import { API_URL } from '@/src/config';
import { minimalGradients } from '@/src/constants/themes';
import { getWorkOrder, updateWorkOrderStatus, addWorkOrderNote, uploadWorkOrderPhoto } from '@/src/services/astrea';
import { showErrorToast, showSuccessToast } from '@/src/lib/toast';
import { useNetworkStatus } from '@/src/hooks/useNetworkStatus';
import type { WorkOrderDetail } from '@/src/types/astrea';
import { PRIORITY_COLORS, WO_STATUS_COLORS } from '@/src/types/astrea';

export default function WorkOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const { isConnected } = useNetworkStatus();
  const [wo, setWo] = useState<WorkOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchWO = useCallback(async () => {
    try {
      const data = await getWorkOrder(Number(id));
      setWo(data);
    } catch {
      showErrorToast('Failed to load work order');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchWO();
  }, [fetchWO]);

  const handleStatusChange = (newStatus: string, label: string) => {
    RNAlert.alert(`Mark as ${label}?`, `Change status to "${label}".`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: label,
        onPress: async () => {
          setActing(true);
          try {
            await updateWorkOrderStatus(Number(id), newStatus);
            fetchWO();
          } catch {
            showErrorToast('Failed to update status');
          } finally {
            setActing(false);
          }
        },
      },
    ]);
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await addWorkOrderNote(Number(id), noteText.trim());
      setNoteText('');
      fetchWO();
    } catch {
      showErrorToast('Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const handlePickPhoto = async (source: 'camera' | 'library') => {
    const ImagePicker = await import('expo-image-picker');

    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permission.status !== 'granted') {
      RNAlert.alert('Permission Required', `Please grant ${source === 'camera' ? 'camera' : 'photo library'} access.`);
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });

    if (result.canceled || !result.assets[0]) return;

    setUploading(true);
    try {
      await uploadWorkOrderPhoto(Number(id), result.assets[0].uri);
      showSuccessToast('Photo uploaded');
      fetchWO();
    } catch {
      showErrorToast('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (!wo) return null;

  const statusColor = WO_STATUS_COLORS[wo.status] ?? colors.textMuted;
  const priorityColor = PRIORITY_COLORS[wo.priority] ?? colors.textMuted;

  const nextStatuses: Record<string, { status: string; label: string }[]> = {
    open: [{ status: 'in_progress', label: 'Start Work' }, { status: 'cancelled', label: 'Cancel' }],
    assigned: [{ status: 'in_progress', label: 'Start Work' }, { status: 'cancelled', label: 'Cancel' }],
    in_progress: [{ status: 'completed', label: 'Complete' }, { status: 'cancelled', label: 'Cancel' }],
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title="Work Order"
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Title & Badges */}
        <Animated.View entering={FadeInUp.delay(50)}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: colors.text, letterSpacing: -0.3, marginBottom: 8 }}>{wo.title}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
            <Pill label={wo.status.replace('_', ' ')} color={statusColor} />
            <Pill label={wo.priority} color={priorityColor} />
            <Pill label={wo.type.replace('_', ' ')} color={colors.textMuted} />
          </View>
        </Animated.View>

        {/* Description */}
        {wo.description && (
          <Animated.View entering={FadeInUp.delay(100)}>
            <Section title="Description" colors={colors}>
              <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}>{wo.description}</Text>
            </Section>
          </Animated.View>
        )}

        {/* Details */}
        <Animated.View entering={FadeInUp.delay(150)}>
          <Section title="Details" colors={colors}>
            <DetailRow label="Site" value={wo.site.name} colors={colors} />
            {wo.device && (
              <Pressable onPress={() => router.push(ROUTES.withParams.device(wo.device!.id) as never)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>Device</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: colors.primary }}>{wo.device.name} ({wo.device.model})</Text>
                    <Icon name="chevron-right" size={14} color={colors.textMuted} />
                  </View>
                </View>
              </Pressable>
            )}
            {wo.assigned_to && <DetailRow label="Assigned to" value={wo.assigned_to.name} colors={colors} />}
            {wo.created_by && <DetailRow label="Created by" value={wo.created_by.name} colors={colors} />}
            <DetailRow label="Created" value={new Date(wo.created_at).toLocaleDateString()} colors={colors} />
          </Section>
        </Animated.View>

        {/* Notes */}
        <Animated.View entering={FadeInUp.delay(200)}>
          <Section title={`Notes (${wo.notes.length})`} colors={colors}>
            {wo.notes.map((note) => (
              <View key={note.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.text }}>{note.user?.name ?? 'System'}</Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>{new Date(note.created_at).toLocaleDateString()}</Text>
                </View>
                <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}>{note.note}</Text>
              </View>
            ))}

            {/* Add Note Input */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TextInput
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Add a note..."
                placeholderTextColor={colors.textMuted}
                style={{
                  flex: 1,
                  backgroundColor: colors.inputBackground,
                  borderRadius: 10,
                  padding: 12,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.inputBorder,
                  fontSize: 14,
                }}
                multiline
              />
              <Button label="Send" size="sm" onPress={handleAddNote} loading={addingNote} disabled={!noteText.trim()} />
            </View>
          </Section>
        </Animated.View>

        {/* Photos */}
        <Animated.View entering={FadeInUp.delay(250)}>
          <Section title={`Photos (${wo.photos.length})`} colors={colors}>
            {wo.photos.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {wo.photos.map((photo) => (
                  <View key={photo.id} style={{ width: '31%', aspectRatio: 1, borderRadius: 8, overflow: 'hidden', backgroundColor: colors.inputBackground }}>
                    <Image
                      source={{ uri: photo.photo_path.startsWith('http') ? photo.photo_path : `${API_URL.replace('/api', '')}/storage/${photo.photo_path}` }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </View>
            )}
            <Pressable
              onPress={() => {
                if (!isConnected) {
                  showErrorToast('Photo upload requires internet');
                  return;
                }
                // Use ImagePickerButton's pattern via action sheet
                RNAlert.alert('Add Photo', 'Choose a source', [
                  { text: 'Camera', onPress: () => handlePickPhoto('camera') },
                  { text: 'Photo Library', onPress: () => handlePickPhoto('library') },
                  { text: 'Cancel', style: 'cancel' },
                ]);
              }}
              disabled={uploading}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                paddingVertical: 12,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderStyle: 'dashed',
              }}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Icon name="add-a-photo" size={18} color={colors.primary} />
                  <Text style={{ fontSize: 14, fontWeight: '500', color: colors.primary }}>Add Photo</Text>
                </>
              )}
            </Pressable>
          </Section>
        </Animated.View>

        {/* Status Actions */}
        {nextStatuses[wo.status] && (
          <Animated.View entering={FadeInUp.delay(300)} style={{ gap: 10, marginTop: 8 }}>
            {nextStatuses[wo.status].map(({ status, label }) => (
              <Button
                key={status}
                label={label}
                variant={status === 'cancelled' ? 'destructive' : status === 'completed' ? 'success' : 'default'}
                onPress={() => handleStatusChange(status, label)}
                loading={acting}
                icon={
                  status === 'completed'
                    ? <Icon name="check-circle" size={18} color="#fff" />
                    : status === 'in_progress'
                    ? <Icon name="play-arrow" size={18} color="#fff" />
                    : undefined
                }
              />
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Pill({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ backgroundColor: color + '20', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color, textTransform: 'capitalize', letterSpacing: 0.3 }}>{label}</Text>
    </View>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: Record<string, string> }) {
  return (
    <View style={{ backgroundColor: colors.cardBackground, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.cardBorder }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>{title}</Text>
      {children}
    </View>
  );
}

function DetailRow({ label, value, colors }: { label: string; value: string; colors: Record<string, string> }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={{ fontSize: 13, color: colors.textSecondary }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{value}</Text>
    </View>
  );
}
