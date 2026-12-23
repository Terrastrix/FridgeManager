import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '../context/ThemeContext';
import { ThemeColors, ThemePresetId } from '../types/theme';
import { PRESET_COLORS } from '../theme/palette';
import ThemeColorPicker from './ThemeColorPicker';

const THEME_PRESETS: { id: Exclude<ThemePresetId, 'custom'>; label: string }[] = [
  { id: 'white', label: 'ホワイト' },
  { id: 'silver', label: 'シルバー' },
  { id: 'black', label: 'ブラック' },
  { id: 'beige', label: 'ベージュ' },
  { id: 'blue', label: 'ブルー' },
];

export default function ThemeSettingsSection() {
  const { setting, previewTheme, setTheme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [showCustomPicker, setShowCustomPicker] = useState(setting.presetId === 'custom');
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>テーマカラー</Text>
      <View style={styles.themeRow}>
        {THEME_PRESETS.map(({ id, label }) => (
          <TouchableOpacity
            key={id}
            testID={`theme-preset-${id}`}
            style={[styles.themeOption, setting.presetId === id && styles.themeOptionSelected]}
            onPress={() => {
              setShowCustomPicker(false);
              setTheme({ presetId: id, customColor: null });
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: setting.presetId === id }}
            accessibilityLabel={setting.presetId === id ? label + '（選択中）' : label}
          >
            <View style={[styles.themeSwatch, { backgroundColor: PRESET_COLORS[id] }]} />
            <Text style={styles.themeLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        testID="theme-preset-custom"
        style={[styles.segment, setting.presetId === 'custom' && styles.segmentSelected]}
        accessibilityRole="tab"
        accessibilityState={{ selected: setting.presetId === 'custom' }}
        onPress={() => {
          if (setting.presetId !== 'custom') {
            setTheme({ presetId: 'custom', customColor: PRESET_COLORS[setting.presetId] });
            setShowCustomPicker(true);
          } else {
            setShowCustomPicker(!showCustomPicker);
          }
        }}
      >
        <Text style={[styles.segmentLabel, setting.presetId === 'custom' && styles.segmentLabelSelected]}>
          カスタムカラー
        </Text>
      </TouchableOpacity>
      {showCustomPicker && setting.presetId === 'custom' && setting.customColor && (
        <ThemeColorPicker color={setting.customColor}
          onPreview={customColor => previewTheme({ presetId: 'custom', customColor })}
          onCommit={customColor => setTheme({ presetId: 'custom', customColor })} />
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  section: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 4,
  },
  themeOption: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.accentSoft,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  themeOptionSelected: {
    borderColor: colors.accent,
  },
  themeSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderColor: colors.textMuted,
    borderWidth: 1,
  },
  themeLabel: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: '600',
  },
  segment: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colors.accentSubtle,
  },
  segmentSelected: {
    backgroundColor: colors.accent,
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textMuted,
  },
  segmentLabelSelected: {
    color: colors.textOnAccent,
  },
});
