import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, GestureResponderEvent } from 'react-native';
import { useThemedStyles } from '../context/ThemeContext';
import { ThemeColors } from '../types/theme';
import { HslColor, hexToHsl, hslToHex } from '../theme/colorPicker';

interface SliderProps {
  label: string;
  value: number;
  max: number;
  colorAt: (value: number) => string;
  onChange: (value: number, commit: boolean) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

function ColorSlider({ label, value, max, colorAt, onChange, onDragStart, onDragEnd }: SliderProps) {
  const styles = useThemedStyles(createStyles);
  const [width, setWidth] = useState(0);
  const update = (event: GestureResponderEvent) => {
    if (width > 0) {
      onChange(Math.round(Math.min(1, Math.max(0, event.nativeEvent.locationX / width)) * max), false);
    }
  };
  return (
    <View>
      <Text style={styles.label}>{label} {Math.round(value)}{max === 360 ? '°' : '%'}</Text>
      <View
        style={styles.track}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={event => {
          onDragStart();
          update(event);
        }}
        onResponderMove={update}
        onResponderRelease={onDragEnd}
        onResponderTerminate={onDragEnd}
        onResponderTerminationRequest={() => false}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max, now: Math.round(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={event => onChange(Math.max(0, Math.min(max, value + (event.nativeEvent.actionName === 'increment' ? 1 : -1))), true)}
      >
        <View pointerEvents="none" style={styles.gradient}>
          {Array.from({ length: 36 }, (_, i) => (
            <View key={i} style={{ flex: 1, backgroundColor: colorAt(i * max / 35) }} />
          ))}
          <View style={[styles.marker, { left: `${value / max * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

interface ThemeColorPickerProps {
  color: string;
  onPreview: (color: string) => void;
  onCommit: (color: string) => void;
}

export default function ThemeColorPicker({ color, onPreview, onCommit }: ThemeColorPickerProps) {
  const styles = useThemedStyles(createStyles);
  const [hsl, setHsl] = useState(() => hexToHsl(color));
  const currentHsl = useRef(hsl);
  const dragStartColor = useRef<string | null>(null);

  const update = (patch: Partial<HslColor>, commit: boolean) => {
    const previous = currentHsl.current;
    const next = { ...previous, ...patch };
    if (next.hue === previous.hue && next.saturation === previous.saturation && next.lightness === previous.lightness) return;

    currentHsl.current = next;
    setHsl(next);
    const nextColor = hslToHex(next);
    if (nextColor === hslToHex(previous)) return;
    if (commit) onCommit(nextColor);
    else onPreview(nextColor);
  };

  const onDragStart = () => {
    dragStartColor.current = hslToHex(currentHsl.current);
  };
  const onDragEnd = () => {
    const startColor = dragStartColor.current;
    dragStartColor.current = null;
    const latestColor = hslToHex(currentHsl.current);
    if (startColor !== null && latestColor !== startColor) onCommit(latestColor);
  };
  return (
    <View testID="theme-custom-picker" style={styles.picker}>
      <View style={styles.previewRow}>
        <View style={[styles.sample, { backgroundColor: color }]} />
        <Text style={styles.label}>{color.toUpperCase()}</Text>
      </View>
      <ColorSlider label="色相" value={hsl.hue} max={360}
        colorAt={hue => hslToHex({ hue, saturation: 1, lightness: 0.5 })}
        onChange={(hue, commit) => update({ hue }, commit)}
        onDragStart={onDragStart} onDragEnd={onDragEnd} />
      <ColorSlider label="彩度" value={hsl.saturation * 100} max={100}
        colorAt={value => hslToHex({ ...hsl, saturation: value / 100 })}
        onChange={(value, commit) => update({ saturation: value / 100 }, commit)}
        onDragStart={onDragStart} onDragEnd={onDragEnd} />
      <ColorSlider label="明度" value={hsl.lightness * 100} max={100}
        colorAt={value => hslToHex({ ...hsl, lightness: value / 100 })}
        onChange={(value, commit) => update({ lightness: value / 100 }, commit)}
        onDragStart={onDragStart} onDragEnd={onDragEnd} />
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  picker: { gap: 6 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sample: { width: 32, height: 32, borderRadius: 6, borderWidth: 1, borderColor: colors.textMuted },
  label: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  track: { height: 44, justifyContent: 'center', paddingHorizontal: 2 },
  gradient: { height: 24, flexDirection: 'row', borderWidth: 1, borderColor: colors.textMuted },
  marker: { position: 'absolute', width: 8, marginLeft: -4, top: -5, bottom: -5, borderRadius: 4,
    borderWidth: 2, borderColor: colors.textPrimary, backgroundColor: colors.surface },
});
