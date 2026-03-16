import { Modal as RNModal, View, Text, Pressable, StyleSheet } from 'react-native';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

export interface AlertDialogAction {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'destructive' | 'cancel';
}

export interface AlertDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  icon?: IconName;
  actions: AlertDialogAction[];
  onDismiss?: () => void;
}

/**
 * Native-styled alert dialog for critical confirmations.
 * Unlike Modal, AlertDialog is specifically designed for alerts, confirmations, and destructive actions.
 *
 * @example
 * ```tsx
 * <AlertDialog
 *   visible={showDelete}
 *   title="Delete Account"
 *   message="This action cannot be undone."
 *   icon="warning"
 *   actions={[
 *     { label: 'Cancel', onPress: () => setShowDelete(false), variant: 'cancel' },
 *     { label: 'Delete', onPress: handleDelete, variant: 'destructive' },
 *   ]}
 * />
 * ```
 */
export function AlertDialog({
  visible,
  title,
  message,
  icon,
  actions,
  onDismiss,
}: AlertDialogProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const getActionColor = (variant?: AlertDialogAction['variant']) => {
    switch (variant) {
      case 'destructive':
        return colors.error;
      case 'cancel':
        return colors.textSecondary;
      default:
        return colors.primary;
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Pressable
          style={[styles.dialog, { backgroundColor: colors.surface }]}
          onPress={(e) => e.stopPropagation()}
        >
          {icon && (
            <View style={styles.iconContainer}>
              <Icon name={icon} size={32} color={colors.primary} />
            </View>
          )}
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {message && (
            <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
          )}
          <View style={[styles.actions, { borderTopColor: colors.border }]}>
            {actions.map((action, index) => (
              <Pressable
                key={index}
                style={[
                  styles.actionButton,
                  index > 0 && {
                    borderLeftWidth: StyleSheet.hairlineWidth,
                    borderLeftColor: colors.border,
                  },
                ]}
                onPress={action.onPress}
              >
                <Text
                  style={[
                    styles.actionText,
                    { color: getActionColor(action.variant) },
                    action.variant === 'cancel' && { fontWeight: '400' },
                    action.variant === 'destructive' && { fontWeight: '600' },
                  ]}
                >
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  dialog: {
    borderRadius: 14,
    width: '100%',
    maxWidth: 320,
    overflow: 'hidden',
  },
  iconContainer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  message: {
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 17,
    fontWeight: '500',
  },
});
