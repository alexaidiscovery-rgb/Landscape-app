import { View, Text, StyleSheet } from 'react-native';
import { Palette, Spacing } from '@/constants/design';
import { MaterialLineItem } from '@/utils/materials';

export type MaterialBreakdownProps = {
  items: MaterialLineItem[];
  title?: string;
};

export const MaterialBreakdown = ({ items, title = 'Material breakdown' }: MaterialBreakdownProps) => {
  if (!items.length) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{title}</Text>
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{item.label}</Text>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
          </View>
          <Text style={styles.quantity}>{item.quantity}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.night,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e2e8f0',
  },
  label: {
    fontWeight: '600',
    color: Palette.night,
  },
  note: {
    color: '#475569',
    fontSize: 12,
    marginTop: 2,
  },
  quantity: {
    fontWeight: '700',
    color: Palette.forest,
  },
});
