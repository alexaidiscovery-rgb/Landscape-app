import { View, Text, StyleSheet } from 'react-native';
import { PropsWithChildren } from 'react';
import { Palette, Spacing } from '@/constants/design';

interface Props {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const SectionHeader = ({ title, subtitle, action }: PropsWithChildren<Props>) => (
  <View style={styles.container}>
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {action}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.forest,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.night,
    opacity: 0.7,
    marginTop: 2,
  },
});
