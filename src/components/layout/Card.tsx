import { PropsWithChildren } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/design';

interface CardProps {
  style?: ViewStyle;
}

export const Card = ({ children, style }: PropsWithChildren<CardProps>) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.sky,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.stone,
  },
});
