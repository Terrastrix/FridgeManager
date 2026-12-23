import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { ThemeColors } from '../../types/theme';
import { isDarkColor } from '../../theme/palette';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { formatJapaneseDate, toISODate } from '../../utils/foodDates';

interface Props {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  /** 読み上げに使う項目名（例: 賞味期限、購入日） */
  label?: string;
  testID?: string;
}

function toDate(iso: string | undefined): Date {
  if (!iso) return new Date();
  const d = new Date(iso);
  return isNaN(d.getTime()) ? new Date() : d;
}

export default function DatePickerField({ value, onChange, label = '賞味期限', testID }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useTheme();
  const [show, setShow] = useState(false);

  function handleChange(_event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setShow(false);
    if (date) onChange(toISODate(date));
  }

  function handleClear() {
    setShow(false);
    onChange(undefined);
  }

  return (
    <View>
      <TouchableOpacity
        testID={testID}
        style={styles.field}
        onPress={() => setShow(true)}
        accessibilityLabel={`${label}を選択`}
      >
        <Text style={[styles.fieldText, !value && styles.placeholder]}>
          {value ? formatJapaneseDate(value) : '未設定（タップして選択）'}
        </Text>
        <Text style={styles.calIcon}>📅</Text>
      </TouchableOpacity>

      {value && (
        <TouchableOpacity
          testID={testID ? `${testID}-clear` : undefined}
          style={styles.clearBtn}
          onPress={handleClear}
        >
          <Text style={styles.clearText}>クリア</Text>
        </TouchableOpacity>
      )}

      {show && (
        <DateTimePicker
          value={toDate(value)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
          {...(Platform.OS === 'ios' ? {
            themeVariant: isDarkColor(colors.surface) ? 'dark' as const : 'light' as const,
            accentColor: colors.accent,
            textColor: colors.textPrimary,
          } : {})}
          onChange={handleChange}
          minimumDate={new Date(2000, 0, 1)}
        />
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.borderInput,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  fieldText: {
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
  },
  placeholder: {
    color: colors.placeholder,
  },
  calIcon: {
    fontSize: 18,
    marginLeft: 8,
  },
  clearBtn: {
    alignSelf: 'flex-end',
    marginTop: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  clearText: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
