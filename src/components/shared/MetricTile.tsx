import { View, Text, StyleSheet } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/design';

interface Props {
  label: string;
  value: string | number;
  caption?: string;
}

export const MetricTile = ({ label, value, caption }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
    {caption ? <Text style={styles.caption}>{caption}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.stone,
  },
  label: {
    fontSize: 13,
    color: Palette.night,
    opacity: 0.8,
  },
  value: {
    fontSize: 22,
    fontWeight: '600',
    color: Palette.forest,
    marginVertical: 4,
  },
  caption: {
    fontSize: 12,
    color: Palette.night,
    opacity: 0.6,
  },
});
