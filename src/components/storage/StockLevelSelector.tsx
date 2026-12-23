import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { ThemeColors } from '../../types/theme';
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { StockLevel } from '../../types/food';
import { useAppSettings } from '../../context/AppSettingsContext';
import { stepButtons, isButtonActive } from '../../utils/stockDisplay';

interface Props {
  itemId: string;
  level: StockLevel;
  onChange: (level: StockLevel) => void;
}

export default function StockLevelSelector({ itemId, level, onChange }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useTheme();
  const levelColors: Record<StockLevel, { bg: string; text: string }> = {
    0: { bg: colors.neutralSurface, text: colors.stockEmptyText },
    1: { bg: colors.accentTint, text: colors.accentText },
    2: { bg: colors.accent, text: colors.textOnAccent },
  };
  const { statusMode } = useAppSettings();
  const buttons = stepButtons(statusMode);

  return (
    <View style={styles.container} testID={`stock-selector-${itemId}`}>
      {buttons.map((btn) => {
        const isSelected = isButtonActive(statusMode, btn.level, level);
        const levelColor = levelColors[btn.level];
        return (
          <TouchableOpacity
            key={btn.level}
            testID={`stock-btn-${itemId}-${btn.level}`}
            style={[
              styles.btn,
              { backgroundColor: isSelected ? levelColor.bg : colors.stockUnselectedSurface },
              isSelected && styles.btnSelected,
            ]}
            onPress={() => onChange(btn.level)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={btn.label}
          >
            <Text
              style={[
                styles.label,
                { color: isSelected ? levelColor.text : colors.stockUnselectedText },
                isSelected && styles.labelSelected,
              ]}
            >
              {btn.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  btn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSelected: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
  labelSelected: {
    fontWeight: '700',
  },
});
