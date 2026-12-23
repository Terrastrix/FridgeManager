import { hexToHsl, hslToHex, HslColor } from '../theme/colorPicker';

const examples: [string, HslColor][] = [
  ['#ffffff', { hue: 0, saturation: 0, lightness: 1 }],
  ['#000000', { hue: 0, saturation: 0, lightness: 0 }],
  ['#808080', { hue: 0, saturation: 0, lightness: 128 / 255 }],
  ['#ff0000', { hue: 0, saturation: 1, lightness: 0.5 }],
  ['#00ff00', { hue: 120, saturation: 1, lightness: 0.5 }],
  ['#0000ff', { hue: 240, saturation: 1, lightness: 0.5 }],
];

it.each(examples)('%s をHSLに双方向変換する', (hex, hsl) => {
  const converted = hexToHsl(hex);
  expect(converted.hue).toBeCloseTo(hsl.hue);
  expect(converted.saturation).toBeCloseTo(hsl.saturation);
  expect(converted.lightness).toBeCloseTo(hsl.lightness);
  expect(hslToHex(hsl)).toBe(hex);
});

it('色相360度は0度と同じ赤になる', () => {
  expect(hslToHex({ hue: 360, saturation: 1, lightness: 0.5 })).toBe('#ff0000');
});

it.each(['#123456', '#d4a51d', '#abcdef', '#010101', '#fefefe'])('%s の往復変換で元の色に戻る', hex => {
  expect(hslToHex(hexToHsl(hex))).toBe(hex);
});
