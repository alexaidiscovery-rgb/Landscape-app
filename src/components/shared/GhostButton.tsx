import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/design';

interface Props {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
}

export const GhostButton = ({ label, onPress, style }: Props) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }, style]}>
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.night,
  },
  label: {
    color: Palette.night,
    fontWeight: '500',
  },
});
