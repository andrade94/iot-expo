import { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import ReanimatedAnimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import { haptics } from '@/src/utils/haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import {
  Button,
  Card,
  Badge,
  StatusDot,
  Input,
  SearchInput,
  SkeletonCard,
  useToast,
  Modal,
  BottomSheet,
  ActionSheet,
  type ActionSheetAction,
  Checkbox,
  CheckboxGroup,
  RadioGroup,
  Select,
  MultiSelect,
  SegmentedControl,
  Switch,
  ProgressBar,
  CircularProgress,
  Separator,
  Chip,
  Avatar,
  ListItem,
  ListItemSwitch,
  ListSectionHeader,
  AccordionItem,
  AccordionGroup,
  Tabs,
  Rating,
  RatingDisplay,
  EmojiRating,
  Stepper,
  Slider,
  RangeSlider,
  Tooltip,
  DatePicker,
  PinInput,
  PhoneInput,
  Icon,
} from '@/src/components/ui';
import type { IconName } from '@/src/components/ui/Icon';
import {
  gradients,
  minimalGradients,
  lightGradients,
  type DesignStyle,
  type ColorMode,
} from '@/src/constants/themes';

// Category data for navigation
const CATEGORIES = [
  { id: 'theme', label: 'Theme', icon: 'palette' },
  { id: 'buttons', label: 'Buttons', icon: 'touch-app' },
  { id: 'inputs', label: 'Inputs', icon: 'edit' },
  { id: 'selection', label: 'Selection', icon: 'check-box' },
  { id: 'feedback', label: 'Feedback', icon: 'notifications' },
  { id: 'display', label: 'Display', icon: 'visibility' },
  { id: 'navigation', label: 'Navigation', icon: 'menu' },
  { id: 'lists', label: 'Lists', icon: 'list' },
] as const;

export default function ShowcaseScreen() {
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();
  const glowStyles = createGlowStyles(SCREEN_WIDTH, SCREEN_HEIGHT);
  const { designStyle, colorMode, setDesignStyle, setColorMode, config } = useDesignTheme();
  const { colors } = config;
  const isGlass = designStyle === 'glass';
  const isDark = colorMode === 'dark';
  const toast = useToast();
  const scrollViewRef = useRef<ScrollView>(null);

  // Category refs for scrolling
  const categoryRefs = useRef<{ [key: string]: number }>({});
  const [activeCategory, setActiveCategory] = useState('theme');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showActionSheet, setShowActionSheet] = useState(false);

  // Form states for demos
  const [checkboxValue, setCheckboxValue] = useState(false);
  const [checkboxGroupValue, setCheckboxGroupValue] = useState<string[]>(['option1']);
  const [radioValue, setRadioValue] = useState('option1');
  const [selectValue, setSelectValue] = useState('');
  const [multiSelectValue, setMultiSelectValue] = useState<string[]>([]);
  const [segmentValue, setSegmentValue] = useState('tab1');
  const [switchValue, setSwitchValue] = useState(true);
  const [sliderValue, setSliderValue] = useState(50);
  const [rangeValue, setRangeValue] = useState<[number, number]>([20, 80]);
  const [stepperValue, setStepperValue] = useState(1);
  const [ratingValue, setRatingValue] = useState(3);
  const [emojiRating, setEmojiRating] = useState<number | null>(null);
  const [dateValue, setDateValue] = useState<Date | null>(null);
  const [pinValue, setPinValue] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [phoneCountry, setPhoneCountry] = useState('US');
  const [searchValue, setSearchValue] = useState('');
  const [tabsValue, setTabsValue] = useState('tab1');
  const [listSwitchValue, setListSwitchValue] = useState(true);
  const progressValue = 65;

  // Action sheet actions
  const actionSheetActions: ActionSheetAction[] = [
    { label: 'Share', icon: 'share', onPress: () => toast.info('Share', 'Share action triggered') },
    { label: 'Edit', icon: 'edit', onPress: () => toast.info('Edit', 'Edit action triggered') },
    {
      label: 'Duplicate',
      icon: 'content-copy',
      onPress: () => toast.success('Duplicated', 'Item duplicated'),
    },
    {
      label: 'Delete',
      icon: 'delete',
      destructive: true,
      onPress: () => toast.error('Deleted', 'Item deleted'),
    },
  ];

  const handleStyleChange = (style: DesignStyle) => {
    haptics.press();
    setDesignStyle(style);
  };

  const handleColorModeChange = (mode: ColorMode) => {
    haptics.tap();
    setColorMode(mode);
  };

  const scrollToCategory = (categoryId: string) => {
    const offset = categoryRefs.current[categoryId];
    if (offset !== undefined && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: offset - 100, animated: true });
      setActiveCategory(categoryId);
      haptics.tap();
    }
  };

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    // Find active category based on scroll position
    let currentCategory = 'theme';
    for (const [id, offset] of Object.entries(categoryRefs.current) as [string, number][]) {
      if (scrollY >= offset - 150) {
        currentCategory = id;
      }
    }
    if (currentCategory !== activeCategory) {
      setActiveCategory(currentCategory);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {/* Background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={
            isGlass
              ? isDark
                ? [...gradients.background]
                : [...lightGradients.background]
              : isDark
                ? [...minimalGradients.backgroundDark]
                : [...minimalGradients.background]
          }
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: isGlass ? 1 : 0, y: 1 }}
        />
        {isGlass && isDark && (
          <>
            <LinearGradient
              colors={[...gradients.glowCyan]}
              style={[glowStyles.glowOrb, glowStyles.glowTopRight]}
            />
            <LinearGradient
              colors={[...gradients.glowPurple]}
              style={[glowStyles.glowOrb, glowStyles.glowBottomLeft]}
            />
          </>
        )}
        {isGlass && !isDark && (
          <>
            <LinearGradient
              colors={[...lightGradients.glowCyan]}
              style={[glowStyles.glowOrb, glowStyles.minimalGlowTopRight]}
            />
            <LinearGradient
              colors={[...lightGradients.glowPurple]}
              style={[glowStyles.glowOrb, glowStyles.minimalGlowBottomLeft]}
            />
          </>
        )}
        {!isGlass && (
          <>
            <LinearGradient
              colors={isDark ? [...minimalGradients.warmGlowDark] : [...minimalGradients.warmGlow]}
              style={[glowStyles.glowOrb, glowStyles.minimalGlowTopRight]}
            />
            <LinearGradient
              colors={isDark ? [...minimalGradients.coolGlowDark] : [...minimalGradients.coolGlow]}
              style={[glowStyles.glowOrb, glowStyles.minimalGlowBottomLeft]}
            />
          </>
        )}
      </View>

      {/* Header */}
      <ScreenHeader
        variant="title"
        title="Component Showcase"
        subtitle="35+ components • 4 themes • Live preview"
      >
        {/* Category Navigation */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryNavContent}
          style={{ marginHorizontal: -20 }}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => scrollToCategory(cat.id)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    activeCategory === cat.id
                      ? colors.primary
                      : isGlass
                        ? 'rgba(255,255,255,0.1)'
                        : colors.surface,
                  borderColor: activeCategory === cat.id ? colors.primary : colors.border,
                },
              ]}
            >
              <Icon
                name={cat.icon as IconName}
                size={16}
                color={activeCategory === cat.id ? '#fff' : colors.textMuted}
              />
              <Text
                style={[
                  styles.categoryChipText,
                  { color: activeCategory === cat.id ? '#fff' : colors.text },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScreenHeader>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* ==================== THEME SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['theme'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Theme Controls" icon="palette" />

          {/* Design Style */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>DESIGN STYLE</Text>
            <View style={styles.themeSelector}>
              <ThemeOption
                label="Minimal"
                description="Clean & Refined"
                isActive={designStyle === 'minimal'}
                onPress={() => handleStyleChange('minimal')}
                theme="minimal"
                isDark={isDark}
              />
              <ThemeOption
                label="Glass"
                description="Blur & Glow"
                isActive={designStyle === 'glass'}
                onPress={() => handleStyleChange('glass')}
                theme="glass"
                isDark={isDark}
              />
            </View>
          </View>

          {/* Color Mode */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>COLOR MODE</Text>
            <View style={styles.themeSelector}>
              <ColorModeOption
                label="Light"
                icon="light-mode"
                isActive={colorMode === 'light'}
                onPress={() => handleColorModeChange('light')}
                colors={colors}
              />
              <ColorModeOption
                label="Dark"
                icon="dark-mode"
                isActive={colorMode === 'dark'}
                onPress={() => handleColorModeChange('dark')}
                colors={colors}
              />
            </View>
          </View>
        </View>

        {/* ==================== BUTTONS SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['buttons'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Buttons & Actions" icon="touch-app" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              BUTTON VARIANTS
            </Text>
            <View style={styles.componentGrid}>
              <Button label="Primary" variant="default" />
              <Button label="Secondary" variant="secondary" />
            </View>
            <View style={[styles.componentGrid, { marginTop: 10 }]}>
              <Button label="Outline" variant="outline" />
              <Button label="Destructive" variant="destructive" />
            </View>
            <View style={[styles.componentGrid, { marginTop: 10 }]}>
              <Button label="Ghost" variant="ghost" />
              <Button label="Loading" loading />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>BUTTON SIZES</Text>
            <View style={styles.componentRow}>
              <Button label="Small" size="sm" />
              <Button label="Default" size="default" />
              <Button label="Large" size="lg" />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>CHIPS</Text>
            <View style={styles.componentRow}>
              <Chip label="Default" />
              <Chip label="Selected" selected />
              <Chip label="Clickable" onPress={() => toast.info('Chip', 'Clicked!')} />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              FLOATING ACTION BUTTON
            </Text>
            <Text style={[styles.fabNote, { color: colors.textSecondary }]}>
              FAB is positioned at bottom-right of screen by default
            </Text>
          </View>
        </View>

        {/* ==================== INPUTS SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['inputs'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Form Inputs" icon="edit" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>TEXT INPUTS</Text>
            <Input label="Email" placeholder="Enter email" icon="email" />
            <Input label="Password" placeholder="Enter password" icon="lock" secureTextEntry />
            <Input label="With Error" placeholder="Invalid input" error="This field is required" />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>SEARCH INPUT</Text>
            <SearchInput
              placeholder="Search components..."
              value={searchValue}
              onChangeText={setSearchValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>PHONE INPUT</Text>
            <PhoneInput
              label="Phone Number"
              value={phoneValue}
              onChangeText={setPhoneValue}
              countryCode={phoneCountry}
              onCountryChange={(c) => setPhoneCountry(c.code)}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>PIN INPUT</Text>
            <PinInput
              length={6}
              value={pinValue}
              onChange={setPinValue}
              onComplete={(code) => toast.success('PIN Complete', `Code: ${code}`)}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>DATE PICKER</Text>
            <DatePicker
              label="Select Date"
              value={dateValue}
              onChange={setDateValue}
              placeholder="Choose a date"
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>SLIDER</Text>
            <Slider
              label="Volume"
              value={sliderValue}
              onValueChange={setSliderValue}
              min={0}
              max={100}
              showValue
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>RANGE SLIDER</Text>
            <RangeSlider
              label="Price Range"
              value={rangeValue}
              onValueChange={setRangeValue}
              min={0}
              max={100}
              formatValue={(v) => `$${v}`}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>STEPPER</Text>
            <Stepper
              label="Quantity"
              value={stepperValue}
              onChange={setStepperValue}
              min={1}
              max={10}
            />
          </View>
        </View>

        {/* ==================== SELECTION SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['selection'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Selection Controls" icon="check-box" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>CHECKBOX</Text>
            <Checkbox
              label="Accept terms and conditions"
              checked={checkboxValue}
              onChange={setCheckboxValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              CHECKBOX GROUP
            </Text>
            <CheckboxGroup
              options={[
                { value: 'option1', label: 'Dark Mode' },
                { value: 'option2', label: 'Notifications' },
                { value: 'option3', label: 'Auto-sync' },
              ]}
              selected={checkboxGroupValue}
              onChange={setCheckboxGroupValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>RADIO GROUP</Text>
            <RadioGroup
              options={[
                { value: 'option1', label: 'Free', description: 'Basic features' },
                { value: 'option2', label: 'Pro', description: '$9.99/month' },
                { value: 'option3', label: 'Enterprise', description: 'Custom pricing' },
              ]}
              value={radioValue}
              onChange={setRadioValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>SELECT</Text>
            <Select
              label="Choose country"
              placeholder="Select a country"
              options={[
                { value: 'us', label: 'United States' },
                { value: 'uk', label: 'United Kingdom' },
                { value: 'ca', label: 'Canada' },
                { value: 'au', label: 'Australia' },
              ]}
              value={selectValue}
              onChange={setSelectValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>MULTI-SELECT</Text>
            <MultiSelect
              label="Select tags"
              placeholder="Choose tags"
              options={[
                { value: 'react', label: 'React' },
                { value: 'typescript', label: 'TypeScript' },
                { value: 'expo', label: 'Expo' },
                { value: 'tailwind', label: 'Tailwind' },
              ]}
              value={multiSelectValue}
              onChange={setMultiSelectValue}
              maxSelected={3}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              SEGMENTED CONTROL
            </Text>
            <SegmentedControl
              options={[
                { value: 'tab1', label: 'Daily' },
                { value: 'tab2', label: 'Weekly' },
                { value: 'tab3', label: 'Monthly' },
              ]}
              value={segmentValue}
              onChange={setSegmentValue}
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>SWITCH</Text>
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>Enable notifications</Text>
              <Switch value={switchValue} onValueChange={setSwitchValue} />
            </View>
          </View>
        </View>

        {/* ==================== FEEDBACK SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['feedback'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Feedback & Modals" icon="notifications" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              TOAST NOTIFICATIONS
            </Text>
            <View style={styles.componentGrid}>
              <Button
                label="Success"
                variant="default"
                size="sm"
                onPress={() => toast.success('Success!', 'Operation completed')}
              />
              <Button
                label="Error"
                variant="destructive"
                size="sm"
                onPress={() => toast.error('Error!', 'Something went wrong')}
              />
            </View>
            <View style={[styles.componentGrid, { marginTop: 10 }]}>
              <Button
                label="Warning"
                variant="outline"
                size="sm"
                onPress={() => toast.warning('Warning!', 'Check your input')}
              />
              <Button
                label="Info"
                variant="secondary"
                size="sm"
                onPress={() => toast.info('Info', 'Here is some information')}
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              MODALS & SHEETS
            </Text>
            <View style={styles.componentGrid}>
              <Button
                label="Modal"
                variant="outline"
                size="sm"
                onPress={() => setShowModal(true)}
              />
              <Button
                label="Bottom Sheet"
                variant="outline"
                size="sm"
                onPress={() => setShowBottomSheet(true)}
              />
            </View>
            <View style={[styles.componentGrid, { marginTop: 10 }]}>
              <Button
                label="Action Sheet"
                variant="secondary"
                size="sm"
                onPress={() => setShowActionSheet(true)}
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>TOOLTIP</Text>
            <View style={styles.componentRow}>
              <Tooltip content="This is a helpful tooltip with more information">
                <Button label="Hover me" variant="outline" size="sm" />
              </Tooltip>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              LOADING STATES
            </Text>
            <SkeletonCard />
          </View>
        </View>

        {/* ==================== DISPLAY SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['display'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Data Display" icon="visibility" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>BADGES</Text>
            <View style={styles.badgeRow}>
              <Badge label="Default" variant="default" />
              <Badge label="Success" variant="success" />
              <Badge label="Warning" variant="warning" />
              <Badge label="Error" variant="error" />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              STATUS INDICATORS
            </Text>
            <View style={styles.statusRow}>
              <StatusItem label="Online" status="success" />
              <StatusItem label="Away" status="warning" pulse />
              <StatusItem label="Busy" status="error" />
              <StatusItem label="Offline" status="offline" />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>AVATARS</Text>
            <View style={styles.componentRow}>
              <Avatar name="John Doe" size="sm" />
              <Avatar name="Jane Smith" size="md" />
              <Avatar name="Bob Wilson" size="lg" />
              <Avatar size="xl" />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>PROGRESS BAR</Text>
            <ProgressBar progress={progressValue} label="Upload Progress" showLabel />
            <View style={[styles.componentRow, { marginTop: 16 }]}>
              <CircularProgress progress={75} size={60} />
              <CircularProgress progress={50} size={60} showLabel />
              <CircularProgress progress={90} size={60} variant="success" />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>RATING</Text>
            <Rating value={ratingValue} onChange={setRatingValue} label="Rate this app" />
            <View style={{ marginTop: 12 }}>
              <RatingDisplay value={4.5} reviewCount={128} />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>EMOJI RATING</Text>
            <EmojiRating
              value={emojiRating}
              onChange={setEmojiRating}
              label="How was your experience?"
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>CARDS</Text>
            <Card variant="default">
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <View style={[styles.cardAvatar, { backgroundColor: colors.primary }]}>
                    <Icon name="person" size={20} color="#fff" />
                  </View>
                  <View style={styles.cardHeaderText}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>Project Update</Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                      2 hours ago
                    </Text>
                  </View>
                  <Badge label="New" variant="default" size="sm" />
                </View>
                <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
                  Dashboard redesign has been approved. Ready for development phase.
                </Text>
              </View>
            </Card>
          </View>
        </View>

        {/* ==================== NAVIGATION SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['navigation'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Navigation" icon="menu" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              TABS - DEFAULT
            </Text>
            <Tabs
              tabs={[
                { key: 'tab1', label: 'Overview' },
                { key: 'tab2', label: 'Analytics' },
                { key: 'tab3', label: 'Reports', badge: 3 },
              ]}
              activeKey={tabsValue}
              onChange={setTabsValue}
              fullWidth
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>TABS - PILLS</Text>
            <Tabs
              tabs={[
                { key: 'tab1', label: 'All' },
                { key: 'tab2', label: 'Active' },
                { key: 'tab3', label: 'Completed' },
              ]}
              activeKey={tabsValue}
              onChange={setTabsValue}
              variant="pills"
              fullWidth
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>
              TABS - UNDERLINE
            </Text>
            <Tabs
              tabs={[
                { key: 'tab1', label: 'Posts', icon: 'article' },
                { key: 'tab2', label: 'Media', icon: 'photo-library' },
                { key: 'tab3', label: 'Likes', icon: 'favorite' },
              ]}
              activeKey={tabsValue}
              onChange={setTabsValue}
              variant="underline"
              fullWidth
            />
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>SEPARATOR</Text>
            <Separator />
            <Separator className="my-4" />
          </View>
        </View>

        {/* ==================== LISTS SECTION ==================== */}
        <View onLayout={(e) => (categoryRefs.current['lists'] = e.nativeEvent.layout.y)}>
          <SectionHeader title="Lists & Accordions" icon="list" />

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>LIST ITEMS</Text>
            <Card>
              <ListSectionHeader title="Settings" />
              <ListItem
                leftIcon="person"
                title="Account"
                subtitle="Manage your account settings"
                showChevron
                onPress={() => toast.info('Account', 'Navigate to account')}
              />
              <ListItem
                leftIcon="notifications"
                title="Notifications"
                subtitle="Configure notifications"
                showChevron
                onPress={() => toast.info('Notifications', 'Navigate to notifications')}
              />
              <ListItemSwitch
                leftIcon="dark-mode"
                title="Dark Mode"
                subtitle="Enable dark theme"
                value={listSwitchValue}
                onValueChange={setListSwitchValue}
              />
            </Card>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionLabel, { color: colors.textMuted }]}>ACCORDION</Text>
            <AccordionGroup>
              <AccordionItem title="What is this template?" icon="help" defaultExpanded>
                <Text style={{ color: colors.textSecondary }}>
                  This is a production-ready Expo template with 35+ components, 20+ hooks, and a
                  comprehensive theme system.
                </Text>
              </AccordionItem>
              <AccordionItem title="How do I customize themes?" icon="palette">
                <Text style={{ color: colors.textSecondary }}>
                  Use the useDesignTheme hook to access and modify the current theme. The template
                  supports minimal and glass styles with light and dark modes.
                </Text>
              </AccordionItem>
              <AccordionItem title="Is TypeScript required?" icon="code">
                <Text style={{ color: colors.textSecondary }}>
                  TypeScript is fully integrated but not required. All components have proper type
                  definitions for the best developer experience.
                </Text>
              </AccordionItem>
            </AccordionGroup>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Expo Mobile Template • 35 Components • 20+ Hooks
          </Text>
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={showModal}
        onClose={() => setShowModal(false)}
        title="Example Modal"
        size="md"
      >
        <View style={styles.modalContent}>
          <Text style={[styles.modalText, { color: colors.text }]}>
            This is a centered modal dialog with blur backdrop on glass theme.
          </Text>
          <View style={styles.modalActions}>
            <Button
              label="Cancel"
              variant="outline"
              size="sm"
              onPress={() => setShowModal(false)}
            />
            <Button
              label="Confirm"
              variant="default"
              size="sm"
              onPress={() => {
                setShowModal(false);
                toast.success('Confirmed!', 'Action confirmed');
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Bottom Sheet */}
      <BottomSheet
        visible={showBottomSheet}
        onClose={() => setShowBottomSheet(false)}
        title="Bottom Sheet"
        showHandle
      >
        <View style={styles.sheetContent}>
          <Text style={[styles.modalText, { color: colors.text }]}>
            This is a bottom sheet that slides up from the bottom.
          </Text>
          <View style={styles.sheetOptions}>
            <Pressable
              style={[styles.sheetOption, { backgroundColor: colors.surface }]}
              onPress={() => {
                setShowBottomSheet(false);
                toast.info('Option 1', 'Selected');
              }}
            >
              <Icon name="star" size={24} color={colors.primary} />
              <Text style={[styles.sheetOptionText, { color: colors.text }]}>Favorite</Text>
            </Pressable>
            <Pressable
              style={[styles.sheetOption, { backgroundColor: colors.surface }]}
              onPress={() => {
                setShowBottomSheet(false);
                toast.info('Option 2', 'Selected');
              }}
            >
              <Icon name="bookmark" size={24} color={colors.primary} />
              <Text style={[styles.sheetOptionText, { color: colors.text }]}>Save for Later</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheet>

      {/* Action Sheet */}
      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        title="Actions"
        message="What would you like to do?"
        actions={actionSheetActions}
      />
    </SafeAreaView>
  );
}

// ==================== HELPER COMPONENTS ====================

function SectionHeader({ title, icon }: { title: string; icon: IconName }) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <View style={styles.sectionHeader}>
      <Icon name={icon} size={24} color={colors.primary} />
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
    </View>
  );
}

function ThemeOption({
  label,
  description,
  isActive,
  onPress,
  theme,
  isDark,
}: {
  label: string;
  description: string;
  isActive: boolean;
  onPress: () => void;
  theme: 'minimal' | 'glass';
  isDark: boolean;
}) {
  const scaleValue = useSharedValue(1);
  const isMinimal = theme === 'minimal';

  const handlePressIn = () => {
    scaleValue.value = withSpring(0.96, { damping: 15, stiffness: 200 });
  };
  const handlePressOut = () => {
    scaleValue.value = withSpring(1, { damping: 12, stiffness: 180 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const bgColor = isMinimal ? (isDark ? '#292524' : '#fff') : isDark ? '#0f172a' : '#f1f5f9';
  const textColor = isDark ? '#fff' : isMinimal ? '#1c1917' : '#0f172a';
  const subTextColor = isDark ? 'rgba(255,255,255,0.6)' : '#666';
  const borderColor = isDark ? 'rgba(255,255,255,0.1)' : '#e8e8e8';
  const checkBg = isMinimal ? '#0d9488' : '#0ea5e9';

  return (
    <ReanimatedAnimated.View style={[styles.themeOption, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.themeOptionInner,
          {
            backgroundColor: bgColor,
            borderColor: isActive ? checkBg : borderColor,
            borderCurve: 'continuous',
          },
        ]}
      >
        <View
          style={[
            styles.themeCheck,
            {
              backgroundColor: isActive ? checkBg : 'transparent',
              borderColor: isActive ? 'transparent' : isDark ? 'rgba(255,255,255,0.3)' : '#ccc',
            },
          ]}
        >
          {isActive && <Icon name="check" size={14} color="#fff" />}
        </View>
        <Text style={[styles.themeLabel, { color: textColor }]}>{label}</Text>
        <Text style={[styles.themeDescription, { color: subTextColor }]}>{description}</Text>
      </Pressable>
    </ReanimatedAnimated.View>
  );
}

function ColorModeOption({
  label,
  icon,
  isActive,
  onPress,
  colors,
}: {
  label: string;
  icon: IconName;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}) {
  const scaleValue = useSharedValue(1);
  const handlePressIn = () => {
    scaleValue.value = withSpring(0.96, { damping: 15, stiffness: 200 });
  };
  const handlePressOut = () => {
    scaleValue.value = withSpring(1, { damping: 12, stiffness: 180 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  return (
    <ReanimatedAnimated.View style={[styles.themeOption, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.colorModeOption,
          {
            backgroundColor: isActive ? colors.primary : colors.surface,
            borderColor: isActive ? colors.primary : colors.border,
            borderCurve: 'continuous',
          },
        ]}
      >
        <Icon name={icon} size={24} color={isActive ? colors.textInverse : colors.text} />
        <Text
          style={[styles.colorModeLabel, { color: isActive ? colors.textInverse : colors.text }]}
        >
          {label}
        </Text>
      </Pressable>
    </ReanimatedAnimated.View>
  );
}

function StatusItem({
  label,
  status,
  pulse,
}: {
  label: string;
  status: 'success' | 'warning' | 'error' | 'offline' | 'default';
  pulse?: boolean;
}) {
  const { config } = useDesignTheme();
  return (
    <View style={styles.statusItem}>
      <StatusDot status={status} pulse={pulse} />
      <Text style={[styles.statusLabel, { color: config.colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

// ==================== STYLES ====================

const createGlowStyles = (screenWidth: number, screenHeight: number) =>
  StyleSheet.create({
    glowOrb: { position: 'absolute', borderRadius: 999 },
    glowTopRight: {
      width: screenWidth * 0.8,
      height: screenWidth * 0.8,
      top: -screenWidth * 0.3,
      right: -screenWidth * 0.3,
    },
    glowBottomLeft: {
      width: screenWidth * 0.7,
      height: screenWidth * 0.7,
      bottom: screenHeight * 0.1,
      left: -screenWidth * 0.35,
    },
    minimalGlowTopRight: {
      width: screenWidth * 1.2,
      height: screenWidth * 1.2,
      top: -screenWidth * 0.6,
      right: -screenWidth * 0.4,
    },
    minimalGlowBottomLeft: {
      width: screenWidth * 1.0,
      height: screenWidth * 1.0,
      bottom: -screenWidth * 0.2,
      left: -screenWidth * 0.5,
    },
  });

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8 },

  // Category Navigation
  categoryNavContent: { paddingHorizontal: 20, paddingVertical: 4, gap: 8 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    borderCurve: 'continuous',
  },
  categoryChipText: { fontSize: 13, fontWeight: '600' },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: { fontSize: 22, fontWeight: '700' },

  // Subsection
  subsection: { marginBottom: 24 },
  subsectionLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 1, marginBottom: 12 },

  // Theme Selector
  themeSelector: { flexDirection: 'row', gap: 12 },
  themeOption: { flex: 1 },
  themeOptionInner: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderCurve: 'continuous',
  },
  themeCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  themeLabel: { fontSize: 16, fontWeight: '600' },
  themeDescription: { fontSize: 12, marginTop: 2 },
  colorModeOption: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    gap: 8,
    borderCurve: 'continuous',
  },
  colorModeLabel: { fontSize: 14, fontWeight: '600' },

  // FAB Note
  fabNote: { fontSize: 13, fontStyle: 'italic' },

  // Component Grid
  componentGrid: { flexDirection: 'row', gap: 10 },
  componentRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },

  // Switch Row
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: 16 },

  // Badges
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusRow: { flexDirection: 'row', gap: 20 },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusLabel: { fontSize: 13 },

  // Card Content
  cardContent: { gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardSubtitle: { fontSize: 13, marginTop: 2 },
  cardBody: { fontSize: 14, lineHeight: 20 },

  // Modal
  modalContent: { gap: 12 },
  modalText: { fontSize: 15, lineHeight: 22 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },

  // Sheet
  sheetContent: { paddingBottom: 20 },
  sheetOptions: { marginTop: 20, gap: 10 },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 14,
    borderCurve: 'continuous',
  },
  sheetOptionText: { fontSize: 16, fontWeight: '500' },

  // Footer
  footer: { marginTop: 40, alignItems: 'center', paddingVertical: 20 },
  footerText: { fontSize: 13 },
});
