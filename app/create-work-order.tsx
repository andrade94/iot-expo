import { View, Text, ScrollView, Alert as RNAlert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Button, Input, Select, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { createWorkOrder, getSites } from '@/src/services/astrea';
import type { Site } from '@/src/types/astrea';
import type { SelectOption } from '@/src/components/ui/Select';

const TYPE_OPTIONS: SelectOption[] = [
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'inspection', label: 'Inspection' },
  { value: 'install', label: 'Installation' },
  { value: 'battery_replace', label: 'Battery Replace' },
  { value: 'sensor_replace', label: 'Sensor Replace' },
];

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function CreateWorkOrderScreen() {
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();
  const { user } = useAuth();

  const [sites, setSites] = useState<Site[]>([]);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [type, setType] = useState<string | null>('maintenance');
  const [priority, setPriority] = useState<string | null>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    getSites()
      .then((data) => setSites(data))
      .catch(() => {});
  }, []);

  const siteOptions: SelectOption[] = sites.map((s) => ({
    value: String(s.id),
    label: s.name,
  }));

  const validate = useCallback((): boolean => {
    const e: Record<string, string> = {};
    if (!siteId) e.site = 'Please select a site';
    if (!title.trim()) e.title = 'Title is required';
    if (title.trim().length > 255) e.title = 'Title must be under 255 characters';
    if (!type) e.type = 'Please select a type';
    if (!priority) e.priority = 'Please select a priority';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [siteId, title, type, priority]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setSubmitting(true);
    try {
      await createWorkOrder(Number(siteId), {
        title: title.trim(),
        description: description.trim() || undefined,
        type: type!,
        priority: priority!,
      });

      RNAlert.alert('Success', 'Work order created.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      RNAlert.alert('Error', err instanceof Error ? err.message : 'Failed to create work order.');
    } finally {
      setSubmitting(false);
    }
  }, [siteId, title, description, type, priority, validate, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title="New Work Order"
        leftAction={{ icon: 'close', onPress: () => router.back() }}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Site */}
          <Animated.View entering={FadeInUp.delay(50)} style={{ marginBottom: 20 }}>
            <Select
              label="Site"
              options={siteOptions}
              value={siteId}
              onChange={setSiteId}
              placeholder="Select a site"
              error={errors.site}
            />
          </Animated.View>

          {/* Title */}
          <Animated.View entering={FadeInUp.delay(100)} style={{ marginBottom: 20 }}>
            <Input
              label="Title"
              placeholder="e.g. Replace battery on sensor #3"
              value={title}
              onChangeText={(t) => { setTitle(t); setErrors((e) => ({ ...e, title: '' })); }}
              error={errors.title}
              icon="title"
            />
          </Animated.View>

          {/* Type & Priority row */}
          <Animated.View entering={FadeInUp.delay(150)} style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <View style={{ flex: 1 }}>
              <Select
                label="Type"
                options={TYPE_OPTIONS}
                value={type}
                onChange={setType}
                placeholder="Select type"
                error={errors.type}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Select
                label="Priority"
                options={PRIORITY_OPTIONS}
                value={priority}
                onChange={setPriority}
                placeholder="Select priority"
                error={errors.priority}
              />
            </View>
          </Animated.View>

          {/* Description */}
          <Animated.View entering={FadeInUp.delay(200)} style={{ marginBottom: 32 }}>
            <Input
              label="Description (optional)"
              placeholder="Additional details..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: 'top' }}
              icon="description"
            />
          </Animated.View>

          {/* Submit */}
          <Animated.View entering={FadeInUp.delay(250)}>
            <Button
              label="Create Work Order"
              onPress={handleSubmit}
              loading={submitting}
              disabled={submitting}
              icon={<Icon name="add-task" size={20} color="#fff" />}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
