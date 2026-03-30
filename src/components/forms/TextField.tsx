import { TextInput, Text, View, StyleSheet, TextInputProps } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/design';

interface Props extends TextInputProps {
  label: string;
  helperText?: string;
}

export const TextField = ({ label, helperText, style, ...rest }: Props) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholderTextColor="#94A3B8"
      style={[styles.input, style]}
      {...rest}
    />
    {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontWeight: '600',
    marginBottom: 4,
    color: Palette.night,
  },
  input: {
    borderWidth: 1,
    borderColor: Palette.stone,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  helper: {
    fontSize: 12,
    color: Palette.night,
    opacity: 0.6,
    marginTop: 4,
  },
});
