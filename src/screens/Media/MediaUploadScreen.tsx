import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card } from '@/components/layout/Card';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { StatusPill } from '@/components/shared/StatusPill';
import { useJobs } from '@/providers/JobProvider';
import { Palette, Spacing } from '@/constants/design';
import { makeId } from '@/utils/id';

export const MediaUploadScreen = () => {
  const { jobs, submitMediaUpload } = useJobs();
  const actionable = jobs.filter((job) => job.status === 'capturing' || job.status === 'awaiting-upload');
  const activeJob = actionable[0];
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleMarkUploaded = async () => {
    if (!activeJob || isSubmitting) return;
    setIsSubmitting(true);
    await submitMediaUpload({
      jobId: activeJob.id,
      coveragePercent: Math.min(100, activeJob.coverage.capturedPercent + 50),
      missingAreas: [],
      assets: [{ id: makeId('asset'), type: 'photo' }],
    });
    setIsSubmitting(false);
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Upload & coverage" subtitle="Ensure capture packages meet MVP requirements" />

      {activeJob ? (
        <Card>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.jobTitle}>{activeJob.name}</Text>
              <Text style={styles.jobSubtitle}>{activeJob.clientName}</Text>
            </View>
            <StatusPill status={activeJob.status} />
          </View>
          <Text style={styles.coverage}>Coverage: {activeJob.coverage.capturedPercent}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(activeJob.coverage.capturedPercent, 100)}%` }]} />
          </View>
          <Text style={styles.coverageNote}>
            {activeJob.coverage.capturedPercent >= 90
              ? 'Ready for measurement — trigger upload when assets sync.'
              : `Need ${Math.max(90 - activeJob.coverage.capturedPercent, 0)}% more coverage to unlock measurement.`}
          </Text>
          {activeJob.coverage.missingAreas.length ? (
            <Text style={styles.missing}>Missing: {activeJob.coverage.missingAreas.join(', ')}</Text>
          ) : null}

          <SectionHeader title="Media tasks" subtitle="Guided capture → upload" />
          {activeJob.mediaTasks.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <Text style={styles.taskLabel}>{task.label}</Text>
              <Text style={[styles.taskStatus, task.status === 'uploaded' && styles.uploaded]}>{task.status}</Text>
            </View>
          ))}

          <PrimaryButton label={isSubmitting ? 'Syncing…' : 'Mark upload complete'} onPress={handleMarkUploaded} disabled={isSubmitting} />

          {activeJob.mediaTasks.filter((task) => task.status !== 'uploaded').length ? (
            <View style={styles.nextShots}>
              <Text style={styles.nextShotsLabel}>Next required shots</Text>
              {activeJob.mediaTasks
                .filter((task) => task.status !== 'uploaded')
                .slice(0, 3)
                .map((task) => (
                  <Text key={task.id} style={styles.nextShotItem}>
                    • {task.label}
                  </Text>
                ))}
            </View>
          ) : null}
        </Card>
      ) : (
        <Card>
          <Text style={{ color: Palette.night }}>No pending uploads. Capture queue is clear.</Text>
        </Card>
      )}

      <Card>
        <SectionHeader title="Processing queue" subtitle="Photogrammetry + segmentation" />
        {jobs
          .filter((job) => job.status === 'processing')
          .map((job) => (
            <View key={job.id} style={styles.queueRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.jobTitle}>{job.name}</Text>
                <Text style={styles.jobSubtitle}>{job.captureMode}</Text>
              </View>
              <Text style={styles.queueEta}>
                ETA: {job.measurementSummary?.processingEtaMinutes ?? 12} min
              </Text>
            </View>
          ))}
      </Card>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.night,
  },
  jobSubtitle: {
    fontSize: 12,
    color: '#475569',
  },
  coverage: {
    fontWeight: '600',
    marginBottom: 4,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: Palette.forest,
  },
  coverageNote: {
    fontSize: 12,
    color: '#475569',
    marginBottom: Spacing.sm,
  },
  missing: {
    color: Palette.danger,
    marginBottom: Spacing.md,
  },
  taskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  taskLabel: {
    flex: 1,
    color: Palette.night,
  },
  taskStatus: {
    textTransform: 'capitalize',
    color: Palette.amber,
    fontWeight: '600',
  },
  uploaded: {
    color: Palette.moss,
  },
  nextShots: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  nextShotsLabel: {
    fontWeight: '600',
    color: Palette.night,
    marginBottom: 4,
  },
  nextShotItem: {
    fontSize: 13,
    color: '#475569',
  },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e2e8f0',
  },
  queueEta: {
    fontWeight: '600',
    color: Palette.forest,
  },
});
