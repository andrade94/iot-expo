import { Image, type ImageStyle } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { type TextStyle } from 'react-native';

/**
 * SF Symbol to MaterialIcons mapping for cross-platform support.
 * SF Symbols are used on iOS, MaterialIcons on Android/Web.
 */
const SF_TO_MATERIAL: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  // Navigation
  'house.fill': 'home',
  house: 'home',
  magnifyingglass: 'search',
  'gearshape.fill': 'settings',
  gearshape: 'settings',
  'person.fill': 'person',
  person: 'person',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'arrow.left': 'arrow-back',
  'arrow.right': 'arrow-forward',
  'arrow.up': 'arrow-upward',
  'arrow.down': 'arrow-downward',

  // Actions
  plus: 'add',
  minus: 'remove',
  xmark: 'close',
  checkmark: 'check',
  'checkmark.circle.fill': 'check-circle',
  pencil: 'edit',
  trash: 'delete',
  'trash.fill': 'delete',
  'trash.circle': 'delete-outline',
  'square.and.arrow.up': 'share',
  'paperplane.fill': 'send',
  paperplane: 'send',

  // Status
  'exclamationmark.triangle.fill': 'warning',
  'exclamationmark.triangle': 'warning',
  'exclamationmark.circle.fill': 'error',
  'exclamationmark.circle': 'error-outline',
  'info.circle.fill': 'info',
  'info.circle': 'info-outline',
  'checkmark.circle': 'check-circle-outline',

  // Communication
  'phone.fill': 'phone',
  phone: 'phone',
  'envelope.fill': 'email',
  envelope: 'mail-outline',
  'message.fill': 'message',
  message: 'chat-bubble-outline',

  // Media
  'camera.fill': 'camera-alt',
  camera: 'camera-alt',
  'photo.fill': 'image',
  photo: 'image',
  'star.fill': 'star',
  star: 'star-outline',
  'heart.fill': 'favorite',
  heart: 'favorite-outline',

  // Misc
  globe: 'language',
  'wifi.slash': 'wifi-off',
  'person.badge.plus': 'person-add',
  iphone: 'phone-android',
  'rectangle.portrait.and.arrow.right': 'login',
  'rectangle.portrait.and.arrow.forward': 'logout',
  'hammer.fill': 'developer-mode',
  'paintpalette.fill': 'palette',
  paintpalette: 'palette',
  'tray.fill': 'inbox',
  tray: 'inbox',
  'compass.fill': 'explore',
  compass: 'explore',
  'eye.fill': 'visibility',
  eye: 'visibility',
  'eye.slash.fill': 'visibility-off',
  'eye.slash': 'visibility-off',
  calendar: 'event',
  'clock.fill': 'schedule',
  clock: 'schedule',
  'bell.fill': 'notifications',
  bell: 'notifications-none',
  'location.fill': 'location-on',
  location: 'location-on',
  'lock.fill': 'lock',
  lock: 'lock-outline',
  'key.fill': 'vpn-key',
  'questionmark.circle': 'help-outline',
  'chevron.down': 'keyboard-arrow-down',
  'chevron.up': 'keyboard-arrow-up',
  'arrow.triangle.2.circlepath': 'sync',
  'doc.on.doc': 'content-copy',
  'square.on.square': 'filter-none',
  ellipsis: 'more-horiz',
  'line.3.horizontal': 'menu',
  'slider.horizontal.3': 'tune',
  'bolt.fill': 'flash-on',
  bolt: 'flash-on',
  'bookmark.fill': 'bookmark',
  bookmark: 'bookmark-outline',
  'tag.fill': 'local-offer',
  tag: 'local-offer',
  'folder.fill': 'folder',
  folder: 'folder-open',
  'doc.fill': 'description',
  doc: 'description',
  'list.bullet': 'list',
  'square.grid.2x2.fill': 'grid-view',
  'square.grid.2x2': 'grid-view',
  'arrow.up.arrow.down': 'sort',
  'line.3.horizontal.decrease': 'filter-list',
  'creditcard.fill': 'credit-card',
  creditcard: 'credit-card',
  'cart.fill': 'shopping-cart',
  cart: 'shopping-cart',
  'bag.fill': 'shopping-bag',
  bag: 'shopping-bag',
};

/**
 * Material icon names that are valid - used as the canonical type
 */
export type IconName = keyof typeof MaterialIcons.glyphMap;

/**
 * SF Symbol names that we support
 */
export type SFSymbolName = keyof typeof SF_TO_MATERIAL;

/**
 * Icon props
 */
export interface IconProps {
  /**
   * Icon name - can be either a MaterialIcons name or SF Symbol name.
   * SF Symbols will be used on iOS, with MaterialIcons fallback on Android/Web.
   */
  name: IconName | SFSymbolName;
  /**
   * Icon size in pixels
   */
  size?: number;
  /**
   * Icon color
   */
  color?: string;
  /**
   * Additional styles
   */
  style?: ImageStyle | TextStyle;
  /**
   * SF Symbol weight (iOS only)
   */
  weight?:
    | 'ultralight'
    | 'thin'
    | 'light'
    | 'regular'
    | 'medium'
    | 'semibold'
    | 'bold'
    | 'heavy'
    | 'black';
  /**
   * Whether to animate the SF Symbol (iOS only)
   */
  animated?: boolean;
}

/**
 * Cross-platform Icon component.
 *
 * Uses SF Symbols on iOS for native look and feel,
 * falls back to MaterialIcons on Android and Web.
 *
 * @example
 * // Using SF Symbol name (works on all platforms)
 * <Icon name="house.fill" size={24} color="#000" />
 *
 * // Using MaterialIcons name directly
 * <Icon name="home" size={24} color="#000" />
 */
export function Icon({ name, size = 24, color = '#000', style, weight = 'regular' }: IconProps) {
  const isIOS = process.env.EXPO_OS === 'ios';

  // Check if this is an SF Symbol name
  const isSFSymbol = name in SF_TO_MATERIAL;

  // Get the SF Symbol name (if it's a material icon, try reverse lookup)
  const sfSymbolName = isSFSymbol ? name : null;

  // Get the MaterialIcons name
  const materialName: IconName = isSFSymbol
    ? SF_TO_MATERIAL[name as SFSymbolName]
    : (name as IconName);

  // On iOS, use SF Symbols via expo-image
  if (isIOS && sfSymbolName) {
    return (
      <Image
        source={`sf:${sfSymbolName}`}
        style={[
          {
            width: size,
            height: size,
            tintColor: color,
          },
          style as ImageStyle,
        ]}
        contentFit="contain"
      />
    );
  }

  // On Android/Web or for non-SF icons, use MaterialIcons
  return <MaterialIcons name={materialName} size={size} color={color} style={style as any} />;
}

/**
 * Get a MaterialIcons name from an SF Symbol name
 */
export function getMaterialIconName(sfSymbol: SFSymbolName): IconName {
  return SF_TO_MATERIAL[sfSymbol];
}

/**
 * Check if an icon name is a valid SF Symbol
 */
export function isSFSymbol(name: string): name is SFSymbolName {
  return name in SF_TO_MATERIAL;
}
