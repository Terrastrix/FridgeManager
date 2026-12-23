import { useThemedStyles } from '../context/ThemeContext';
import { ThemeColors } from '../types/theme';
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface TabDef {
  key: string;
  label: string;
  icon: string;
}

interface Props {
  tabs: TabDef[];
  activeKey: string;
  onSelect: (key: string) => void;
}

export default function BottomTabBar({ tabs, activeKey, onSelect }: Props) {
  const styles = useThemedStyles(createStyles);
  // 3ボタンナビゲーション端末でシステムナビバーとタブバーが重なり
  // タップがナビバーに吸われるのを防ぐ（edge-to-edge対応）
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: 6 + insets.bottom }]} testID="bottom-tab-bar">
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <TouchableOpacity
            key={tab.key}
            testID={`bottom-tab-${tab.key}`}
            style={styles.tab}
            onPress={() => onSelect(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={styles.icon}>{tab.icon}</Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    gap: 2,
  },
  icon: {
    fontSize: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.accentText,
    fontWeight: '700',
  },
});
