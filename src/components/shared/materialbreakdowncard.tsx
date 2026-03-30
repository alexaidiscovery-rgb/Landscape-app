import { View, Text, StyleSheet } from 'react-native';
import { Card } from '@/components/layout/Card';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { Palette, Spacing } from '@/constants/design';
import { MaterialBreakdown } from '@/utils/materials';

export const MaterialBreakdownCard = ({ breakdown }: { breakdown: MaterialBreakdown }) => {
  return (
    <Card>
      <SectionHeader title="Material & labor preview" subtitle="Auto-derived from measurements" />
      <View style={styles.grid}>
        <Stat label="Turf prep" value={`${breakdown.turfSqFt.toLocaleString()} sq ft`} />
        <Stat label="Mulch" value={`${breakdown.mulchCubicYd} cu yd`} />
        <Stat label="Rock" value={`${breakdown.rockTons} tons`} />
        <Stat label="Edging" value={`${breakdown.edgingLinearFt.toLocaleString()} lf`} />
        <Stat label="Plant counts" value={`${breakdown.plantCount}`} />
        <Stat label="Crew hours" value={`${breakdown.laborHours} hrs`} />
      </View>
    </Card>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.stat}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  stat: {
    width: '45%',
  },
  statLabel: {
    color: '#475569',
    fontSize: 12,
  },
  statValue: {
    fontWeight: '600',
    color: Palette.night,
  },
});
