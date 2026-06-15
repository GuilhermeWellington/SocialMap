export const colors = {
  background: '#050816',
  card: '#0F172A',
  orange: '#FF6A00',
  orangeLight: '#FF8C42',
  white: '#FFFFFF',
  gray: '#94A3B8',
  border: '#1E293B',
  blue: '#3B82F6',
  green: '#22C55E',
  purple: '#A855F7',
  primary: '#FF6A00',
  secondary: '#FF8C42',
  success: '#22C55E',
  danger: '#EF4444',
} as const;

export function shadow(offsetY: number, blur: number, color: string, opacity: number): string {
  let hex = color.replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `0 ${offsetY}px ${blur}px 0 rgba(${r},${g},${b},${opacity})`;
}
