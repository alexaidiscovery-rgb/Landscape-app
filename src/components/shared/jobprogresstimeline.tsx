import { View, Text, StyleSheet } from 'react-native';
import { CaptureJob } from '@/types/jobs';
import { Palette, Spacing } from '@/constants/design';
import { Card } from '@/components/layout/Card';

export const JobProgressTimeline = ({ job }: { job: CaptureJob }) => {
  const steps = buildSteps(job);

  return (
    <Card>
      <Text style={styles.heading}>Job progression</Text>
      {steps.map((step, index) => (
        <View key={step.id} style={styles.stepRow}>
          <View style={styles.markerWrapper}>
            <View
              style={[
                styles.marker,
                step.state === 'complete' && styles.markerComplete,
                step.state === 'active' && styles.markerActive,
              ]}
            />
            {index !== steps.length - 1 && <View style={styles.connector} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDescription}>{step.description}</Text>
          </View>
          <Text style={[styles.badge, badgeStyles[step.state]]}>{step.state}</Text>
        </View>
      ))}
    </Card>
  );
};

const buildSteps = (job: CaptureJob) => {
  const captureComplete = job.status !== 'draft';
  const uploadComplete = job.coverage.capturedPercent >= 80 || ['processing', 'ready'].includes(job.status);
  const measurementComplete = Boolean(job.measurementSummary);
  const proposalComplete = Boolean(job.proposalSummary);

  const steps = [
    {
      id: 'capture',
      title: 'Capture walkthrough',
      description: captureComplete ? 'Walkthrough logged' : 'Need coverage ≥ 90% before upload',
      complete: captureComplete,
    },
    {
      id: 'media',
      title: 'Media uploads',
      description: uploadComplete
        ? 'Media synced to processing queue'
        : `${job.coverage.capturedPercent}% coverage · ${job.mediaTasks.filter((task) => task.status !== 'uploaded').length} tasks open`,
      complete: uploadComplete,
    },
    {
      id: 'measurement',
      title: 'Measurement run',
      description: measurementComplete
        ? `Processed ${job.measurementSummary?.lastProcessedAt.slice(0, 10)}`
        : `ETA ${(job.measurementSummary?.processingEtaMinutes ?? 6)} min once queued`,
      complete: measurementComplete,
    },
    {
      id: 'proposal',
      title: 'Proposal package',
      description: proposalComplete
        ? `${job.proposalSummary?.deliverables.length ?? 0} deliverables ready`
        : 'Generate a BOM → proposal for the estimator review',
      complete: proposalComplete,
    },
  ];

  const firstPendingIndex = steps.findIndex((step) => !step.complete);

  return steps.map((step, index) => {
    let state: 'complete' | 'active' | 'upcoming' = 'complete';
    if (!step.complete && index === firstPendingIndex) {
      state = 'active';
    } else if (!step.complete) {
      state = 'upcoming';
    }
    return { ...step, state };
  });
};

const styles = StyleSheet.create({
  heading: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: Spacing.md,
    color: Palette.night,
  },
  stepRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  markerWrapper: {
    width: 24,
    alignItems: 'center',
  },
  marker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Palette.stone,
    backgroundColor: '#fff',
  },
  markerComplete: {
    borderColor: Palette.forest,
    backgroundColor: Palette.meadow,
  },
  markerActive: {
    borderColor: Palette.amber,
    backgroundColor: '#fff7ed',
  },
  connector: {
    flex: 1,
    width: 2,
    backgroundColor: '#e2e8f0',
    marginTop: 2,
  },
  stepTitle: {
    fontWeight: '600',
    color: Palette.night,
  },
  stepDescription: {
    color: '#475569',
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    textTransform: 'capitalize',
    fontWeight: '600',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 12,
    fontSize: 12,
  },
});

const badgeStyles = StyleSheet.create({
  complete: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  active: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  upcoming: {
    backgroundColor: '#e2e8f0',
    color: '#475569',
  },
});
