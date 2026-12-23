import { useTheme, useThemedStyles } from '../context/ThemeContext';
import { ThemeColors } from '../types/theme';
import React from 'react';
import { View, TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';

export const LINKING_WAIT_MESSAGE = 'この処理には10秒ほどかかることがあります。そのままお待ちください。';

interface Props {
  isLinking: boolean;
  onPress: () => void;
}

// 「家族と共有する」ボタン。Google 承認後にコード交換・アカウントリンク・クラウド移行が続き
// 10秒ほどかかることがあるため、処理中は待ち時間の目安を表示する。
export default function LinkGoogleButton({ isLinking, onPress }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useTheme();
  return (
    <View>
      <TouchableOpacity
        testID="btn-link-google"
        style={[styles.button, isLinking && styles.buttonDisabled]}
        onPress={onPress}
        disabled={isLinking}
      >
        {isLinking ? (
          <ActivityIndicator testID="link-loading" color={colors.textOnAccent} />
        ) : (
          <Text style={styles.buttonText}>家族と共有する</Text>
        )}
      </TouchableOpacity>
      {isLinking && (
        <Text testID="link-loading-message" style={styles.message}>
          {LINKING_WAIT_MESSAGE}
        </Text>
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.textOnAccent,
    fontSize: 15,
    fontWeight: '700',
  },
  message: {
    marginTop: 8,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
    textAlign: 'center',
  },
});
