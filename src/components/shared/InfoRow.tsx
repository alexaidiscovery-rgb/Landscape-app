import { View, Text, StyleSheet } from 'react-native';
import { Spacing } from '@/constants/design';

interface Props {
  label: string;
  value: string;
}

export const InfoRow = ({ label, value }: Props) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  label: {
    fontSize: 13,
    color: '#475569',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
});
