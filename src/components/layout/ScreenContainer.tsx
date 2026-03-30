import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Spacing } from '@/constants/design';

export const ScreenContainer = ({ children }: PropsWithChildren) => (
  <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
    {children}
  </ScrollView>
);

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    gap: Spacing.lg,
  },
});
