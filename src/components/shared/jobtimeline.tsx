import { View, Text, StyleSheet } from 'react-native';
import { CaptureJob } from '@/types/jobs';
import { Palette, Spacing } from '@/constants/design';
import { buildJobTimeline } from '@/utils/jobtimeline';

const statusColors = {
  complete: Palette.moss,
  'in-progress': Palette.amber,
  pending: '#cbd5f5',
};

type Props = {
  job: CaptureJob;
};

export const JobTimeline = ({ job }: Props) => {
  const steps = buildJobTimeline(job);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Job progression</Text>
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        return (
          <View key={step.id} style={styles.row}>
            <View style={styles.indicatorColumn}>
              <View style={[styles.dot, { backgroundColor: statusColors[step.status] }]} />
              {!isLast ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.content}>
              <Text style={styles.label}>{step.label}</Text>
              <Text style={styles.detail}>{step.detail}</Text>
            </View>
          </View>
        );
      })}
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
    gap: Spacing.sm,
  },
  indicatorColumn: {
    width: 16,
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#e2e8f0',
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  label: {
    fontWeight: '600',
    color: Palette.night,
  },
  detail: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
});
