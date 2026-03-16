import { useState, useCallback, useRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Modal, FlatList } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

// Common country codes
const COUNTRIES = [
  { code: 'US', dialCode: '+1', name: 'United States', flag: '\u{1F1FA}\u{1F1F8}' },
  { code: 'GB', dialCode: '+44', name: 'United Kingdom', flag: '\u{1F1EC}\u{1F1E7}' },
  { code: 'CA', dialCode: '+1', name: 'Canada', flag: '\u{1F1E8}\u{1F1E6}' },
  { code: 'AU', dialCode: '+61', name: 'Australia', flag: '\u{1F1E6}\u{1F1FA}' },
  { code: 'DE', dialCode: '+49', name: 'Germany', flag: '\u{1F1E9}\u{1F1EA}' },
  { code: 'FR', dialCode: '+33', name: 'France', flag: '\u{1F1EB}\u{1F1F7}' },
  { code: 'ES', dialCode: '+34', name: 'Spain', flag: '\u{1F1EA}\u{1F1F8}' },
  { code: 'IT', dialCode: '+39', name: 'Italy', flag: '\u{1F1EE}\u{1F1F9}' },
  { code: 'BR', dialCode: '+55', name: 'Brazil', flag: '\u{1F1E7}\u{1F1F7}' },
  { code: 'MX', dialCode: '+52', name: 'Mexico', flag: '\u{1F1F2}\u{1F1FD}' },
  { code: 'JP', dialCode: '+81', name: 'Japan', flag: '\u{1F1EF}\u{1F1F5}' },
  { code: 'KR', dialCode: '+82', name: 'South Korea', flag: '\u{1F1F0}\u{1F1F7}' },
  { code: 'CN', dialCode: '+86', name: 'China', flag: '\u{1F1E8}\u{1F1F3}' },
  { code: 'IN', dialCode: '+91', name: 'India', flag: '\u{1F1EE}\u{1F1F3}' },
  { code: 'RU', dialCode: '+7', name: 'Russia', flag: '\u{1F1F7}\u{1F1FA}' },
  { code: 'NL', dialCode: '+31', name: 'Netherlands', flag: '\u{1F1F3}\u{1F1F1}' },
  { code: 'BE', dialCode: '+32', name: 'Belgium', flag: '\u{1F1E7}\u{1F1EA}' },
  { code: 'CH', dialCode: '+41', name: 'Switzerland', flag: '\u{1F1E8}\u{1F1ED}' },
  { code: 'AT', dialCode: '+43', name: 'Austria', flag: '\u{1F1E6}\u{1F1F9}' },
  { code: 'SE', dialCode: '+46', name: 'Sweden', flag: '\u{1F1F8}\u{1F1EA}' },
  { code: 'NO', dialCode: '+47', name: 'Norway', flag: '\u{1F1F3}\u{1F1F4}' },
  { code: 'DK', dialCode: '+45', name: 'Denmark', flag: '\u{1F1E9}\u{1F1F0}' },
  { code: 'FI', dialCode: '+358', name: 'Finland', flag: '\u{1F1EB}\u{1F1EE}' },
  { code: 'PL', dialCode: '+48', name: 'Poland', flag: '\u{1F1F5}\u{1F1F1}' },
  { code: 'PT', dialCode: '+351', name: 'Portugal', flag: '\u{1F1F5}\u{1F1F9}' },
  { code: 'IE', dialCode: '+353', name: 'Ireland', flag: '\u{1F1EE}\u{1F1EA}' },
  { code: 'NZ', dialCode: '+64', name: 'New Zealand', flag: '\u{1F1F3}\u{1F1FF}' },
  { code: 'SG', dialCode: '+65', name: 'Singapore', flag: '\u{1F1F8}\u{1F1EC}' },
  { code: 'HK', dialCode: '+852', name: 'Hong Kong', flag: '\u{1F1ED}\u{1F1F0}' },
  { code: 'AE', dialCode: '+971', name: 'UAE', flag: '\u{1F1E6}\u{1F1EA}' },
  { code: 'SA', dialCode: '+966', name: 'Saudi Arabia', flag: '\u{1F1F8}\u{1F1E6}' },
  { code: 'IL', dialCode: '+972', name: 'Israel', flag: '\u{1F1EE}\u{1F1F1}' },
  { code: 'ZA', dialCode: '+27', name: 'South Africa', flag: '\u{1F1FF}\u{1F1E6}' },
  { code: 'NG', dialCode: '+234', name: 'Nigeria', flag: '\u{1F1F3}\u{1F1EC}' },
  { code: 'EG', dialCode: '+20', name: 'Egypt', flag: '\u{1F1EA}\u{1F1EC}' },
  { code: 'AR', dialCode: '+54', name: 'Argentina', flag: '\u{1F1E6}\u{1F1F7}' },
  { code: 'CL', dialCode: '+56', name: 'Chile', flag: '\u{1F1E8}\u{1F1F1}' },
  { code: 'CO', dialCode: '+57', name: 'Colombia', flag: '\u{1F1E8}\u{1F1F4}' },
  { code: 'PE', dialCode: '+51', name: 'Peru', flag: '\u{1F1F5}\u{1F1EA}' },
  { code: 'TH', dialCode: '+66', name: 'Thailand', flag: '\u{1F1F9}\u{1F1ED}' },
  { code: 'VN', dialCode: '+84', name: 'Vietnam', flag: '\u{1F1FB}\u{1F1F3}' },
  { code: 'PH', dialCode: '+63', name: 'Philippines', flag: '\u{1F1F5}\u{1F1ED}' },
  { code: 'MY', dialCode: '+60', name: 'Malaysia', flag: '\u{1F1F2}\u{1F1FE}' },
  { code: 'ID', dialCode: '+62', name: 'Indonesia', flag: '\u{1F1EE}\u{1F1E9}' },
];

export type Country = (typeof COUNTRIES)[0];

export interface PhoneInputProps {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  countryCode?: string;
  onCountryChange?: (country: Country) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  defaultCountry?: string;
}

export function PhoneInput({
  label,
  value,
  onChangeText,
  countryCode,
  onCountryChange,
  placeholder = 'Phone number',
  disabled = false,
  error,
  defaultCountry = 'US',
}: PhoneInputProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const inputRef = useRef<TextInput>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const selectedCountry =
    COUNTRIES.find((c) => c.code === (countryCode || defaultCountry)) || COUNTRIES[0];

  const filteredCountries = searchQuery
    ? COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.dialCode.includes(searchQuery) ||
          c.code.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : COUNTRIES;

  const handleCountrySelect = useCallback(
    (country: Country) => {
      onCountryChange?.(country);
      setShowPicker(false);
      setSearchQuery('');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      inputRef.current?.focus();
    },
    [onCountryChange],
  );

  const formatPhoneNumber = (text: string) => {
    // Remove non-numeric characters
    const cleaned = text.replace(/\D/g, '');
    onChangeText(cleaned);
  };

  const inputBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const inputBorder = error
    ? colors.error
    : isFocused
      ? colors.primary
      : isGlass
        ? isDark
          ? 'rgba(255,255,255,0.1)'
          : 'rgba(15,23,42,0.08)'
        : colors.border;

  const modalBg = isGlass
    ? isDark
      ? 'rgba(30,41,59,0.95)'
      : 'rgba(255,255,255,0.95)'
    : isDark
      ? colors.surface
      : '#fff';

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: inputBg,
            borderColor: inputBorder,
            borderRadius: spacing.inputRadius,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
        accessibilityLabel="Phone number"
      >
        {/* Country Selector */}
        <Pressable onPress={() => !disabled && setShowPicker(true)} style={styles.countrySelector}>
          <Text style={styles.flag}>{selectedCountry.flag}</Text>
          <Text style={[styles.dialCode, { color: colors.text }]}>{selectedCountry.dialCode}</Text>
          {/* arrow-drop-down is a valid MaterialIcons name not in the SF Symbol mapping; Icon falls back to MaterialIcons */}
          <Icon name="arrow-drop-down" size={20} color={colors.textMuted} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: inputBorder }]} />

        {/* Phone Input */}
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.text }]}
          value={value}
          onChangeText={formatPhoneNumber}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
          editable={!disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}

      {/* Country Picker Modal */}
      <Modal
        visible={showPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowPicker(false)} />
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: modalBg,
                borderColor: isGlass
                  ? isDark
                    ? 'rgba(255,255,255,0.1)'
                    : 'rgba(15,23,42,0.08)'
                  : colors.border,
              },
            ]}
          >
            {isGlass && process.env.EXPO_OS === 'ios' && (
              <BlurView
                intensity={isDark ? 40 : 60}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            )}

            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Select Country</Text>
              <Pressable onPress={() => setShowPicker(false)}>
                <Icon name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            {/* Search */}
            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: isGlass
                    ? isDark
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(15,23,42,0.05)'
                    : isDark
                      ? 'rgba(255,255,255,0.1)'
                      : '#f5f5f5',
                  borderRadius: spacing.inputRadius,
                },
              ]}
            >
              <Icon name="search" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search countries..."
                placeholderTextColor={colors.textMuted}
                autoFocus
              />
            </View>

            {/* Country List */}
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handleCountrySelect(item)}
                  style={[
                    styles.countryItem,
                    item.code === selectedCountry.code && {
                      backgroundColor: isGlass
                        ? isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(15,23,42,0.05)'
                        : isDark
                          ? 'rgba(255,255,255,0.1)'
                          : '#f5f5f5',
                    },
                  ]}
                >
                  <Text style={styles.countryFlag}>{item.flag}</Text>
                  <Text style={[styles.countryName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.countryDialCode, { color: colors.textMuted }]}>
                    {item.dialCode}
                  </Text>
                  {item.code === selectedCountry.code && (
                    <Icon name="check" size={20} color={colors.primary} />
                  )}
                </Pressable>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Get full phone number with dial code
export function getFullPhoneNumber(dialCode: string, number: string): string {
  return `${dialCode}${number}`;
}

// Validate phone number (basic validation)
export function isValidPhoneNumber(number: string): boolean {
  const cleaned = number.replace(/\D/g, '');
  return cleaned.length >= 7 && cleaned.length <= 15;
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  flag: {
    fontSize: 20,
    marginRight: 6,
  },
  dialCode: {
    fontSize: 16,
    fontWeight: '500',
  },
  divider: {
    width: 1,
    height: 24,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  error: {
    fontSize: 12,
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    maxHeight: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
  },
  listContent: {
    paddingBottom: 40,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  countryFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  countryName: {
    flex: 1,
    fontSize: 16,
  },
  countryDialCode: {
    fontSize: 14,
    marginRight: 8,
  },
});
