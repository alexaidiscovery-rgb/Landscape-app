import { Text, View, StyleSheet } from 'react-native';
import { StatusColors } from '@/constants/design';

interface Props {
  status: string;
}

export const StatusPill = ({ status }: Props) => {
  const color = StatusColors[status] ?? '#94A3B8';
  return (
    <View style={[styles.pill, { backgroundColor: `${color}33`, borderColor: color }]}> 
      <Text style={[styles.text, { color }]}>{status.replace('-', ' ')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
