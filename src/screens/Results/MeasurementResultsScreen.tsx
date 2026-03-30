import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card } from '@/components/layout/Card';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusPill } from '@/components/shared/StatusPill';
import { useJobs } from '@/providers/JobProvider';
import { InfoRow } from '@/components/shared/InfoRow';
import { Palette, Spacing } from '@/constants/design';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { MaterialBreakdown } from '@/components/shared/materialbreakdown';
import { buildMaterialPlan } from '@/utils/materials';

export const MeasurementResultsScreen = () => {
  const { jobs, requestMeasurement } = useJobs();
  const measured = jobs.filter((job) => job.measurementSummary);
  const awaiting = jobs.filter((job) => !job.measurementSummary);
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequest = async () => {
    if (!awaiting.length || isRequesting) return;
    setIsRequesting(true);
    await requestMeasurement({ jobId: awaiting[0].id, mode: 'photogrammetry', priority: 'standard' });
    setIsRequesting(false);
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Measurement results" subtitle="Auto quantities from photogrammetry + segmentation" />

      {awaiting.length ? (
        <Card>
          <Text style={styles.awaitingTitle}>Jobs awaiting measurement</Text>
          <Text style={styles.awaitingSubtitle}>{awaiting[0].name}</Text>
          <PrimaryButton label={isRequesting ? 'Requesting…' : 'Request measurement run'} onPress={handleRequest} disabled={isRequesting} />
        </Card>
      ) : null}

      {measured.map((job) => (
        <Card key={job.id}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.jobTitle}>{job.name}</Text>
              <Text style={styles.subTitle}>{job.clientName}</Text>
            </View>
            <StatusPill status={job.status} />
          </View>
          <InfoRow label="Turf" value={`${job.measurementSummary?.turfSqFt.toLocaleString()} sq ft`} />
          <InfoRow label="Beds" value={`${job.measurementSummary?.bedSqFt.toLocaleString()} sq ft`} />
          <InfoRow label="Hardscape" value={`${job.measurementSummary?.hardscapeLinearFt.toLocaleString()} lf`} />
          <InfoRow label="Mulch" value={`${job.measurementSummary?.mulchCubicYd} cu yd`} />
          <InfoRow label="Plant counts" value={`${job.measurementSummary?.plantCount}`} />
          <MaterialBreakdown
            items={job.measurementSummary ? buildMaterialPlan(job.measurementSummary) : []}
            title="Material plan"
          />
          <Text style={styles.confidence}>Confidence: {job.measurementSummary?.confidence}</Text>
          <Text style={styles.timestamp}>Last processed {job.measurementSummary?.lastProcessedAt}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  subTitle: {
    fontSize: 12,
    color: '#475569',
  },
  confidence: {
    marginTop: Spacing.sm,
    fontWeight: '600',
    color: Palette.forest,
  },
  timestamp: {
    fontSize: 12,
    color: '#475569',
  },
  awaitingTitle: {
    fontWeight: '600',
    marginBottom: 4,
    color: Palette.night,
  },
  awaitingSubtitle: {
    marginBottom: Spacing.sm,
    color: '#475569',
  },
});
