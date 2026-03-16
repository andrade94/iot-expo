import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import useDesignTheme from '@/src/hooks/useDesignTheme';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

function ErrorFallback({ error, onReset }: { error: Error | null; onReset: () => void }) {
  const { t } = useTranslation();
  const { config } = useDesignTheme();
  const { colors } = config;
  const isDark = config.isDark;

  return (
    <View
      style={{ backgroundColor: colors.background }}
      className="flex-1 items-center justify-center px-6"
    >
      <Text style={{ color: colors.text }} className="text-4xl mb-4">
        !
      </Text>
      <Text style={{ color: colors.text }} className="text-xl font-bold text-center mb-2">
        {t('somethingWentWrong')}
      </Text>
      <Text style={{ color: colors.textSecondary }} className="text-sm text-center mb-6">
        {t('unexpectedError')}
      </Text>
      {__DEV__ && error && (
        <View
          style={{
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#fee2e2',
            borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : '#fca5a5',
          }}
          className="border rounded-xl p-4 mb-6 w-full"
        >
          <Text style={{ color: isDark ? '#fca5a5' : '#b91c1c' }} className="text-xs font-mono">
            {error.message}
          </Text>
        </View>
      )}
      <Pressable
        onPress={onReset}
        style={{ backgroundColor: colors.primary }}
        className="rounded-xl px-8 py-4 active:opacity-80"
      >
        <Text style={{ color: colors.textInverse }} className="font-semibold text-base">
          {t('tryAgain')}
        </Text>
      </Pressable>
    </View>
  );
}

/**
 * Root Error Boundary
 * Catches unhandled JS errors and displays a fallback UI instead of crashing.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    // TODO: Send to your error reporting service (Sentry, Bugsnag, etc.)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return <ErrorFallback error={this.state.error} onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}
