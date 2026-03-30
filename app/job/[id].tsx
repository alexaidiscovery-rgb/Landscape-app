import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useJobs } from '@/providers/JobProvider';
import { StatusPill } from '@/components/shared/StatusPill';
import { Card } from '@/components/layout/Card';
import { Palette, Spacing } from '@/constants/design';
import { InfoRow } from '@/components/shared/InfoRow';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { GhostButton } from '@/components/shared/GhostButton';
import { JobTimeline } from '@/components/shared/jobtimeline';
import { MaterialBreakdown } from '@/components/shared/materialbreakdown';
import { buildMaterialPlan, deriveMaterialBreakdown } from '@/utils/materials';
import { makeId } from '@/utils/id';

export default function JobDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { jobs, submitMediaUpload, requestMeasurement } = useJobs();
  const job = jobs.find((item) => item.id === id);
  const [isUploading, setIsUploading] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  if (!job) {
    return (
      <View style={styles.center}>
        <Text>Job not found.</Text>
      </View>
    );
  }

  const handleQuickUpload = async () => {
    if (isUploading) return;
    setIsUploading(true);
    await submitMediaUpload({
      jobId: job.id,
      coveragePercent: Math.min(100, (job.coverage?.capturedPercent ?? 0) + 35),
      missingAreas: [],
      assets: [{ id: makeId('asset'), type: 'photo' }],
    });
    setIsUploading(false);
  };

  const handleMeasurementRequest = async () => {
    if (isRequesting || job.measurementSummary) return;
    setIsRequesting(true);
    await requestMeasurement({ jobId: job.id, mode: 'photogrammetry', priority: 'standard' });
    setIsRequesting(false);
  };

  const materialItems = job.measurementSummary ? buildMaterialPlan(job.measurementSummary) : [];
  const derivedBreakdown = job.measurementSummary ? deriveMaterialBreakdown(job) : undefined;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{job.name}</Text>
            <Text style={styles.subtitle}>{job.clientName}</Text>
          </View>
          <StatusPill status={job.status} />
        </View>
        <InfoRow label="Property type" value={job.propertyType} />
        <InfoRow label="Acreage" value={`${job.acreage} ac`} />
        <InfoRow label="Capture mode" value={job.captureMode} />
        <Text style={styles.sectionTitle}>Requested services</Text>
        <Text style={styles.body}>{job.requestedServices.join(', ')}</Text>
        <Text style={styles.sectionTitle}>Notes</Text>
        <Text style={styles.body}>{job.notes}</Text>

        <JobTimeline job={job} />
        <View style={styles.actions}>
          {(job.status === 'capturing' || job.status === 'awaiting-upload') && (
            <PrimaryButton
              label={isUploading ? 'Syncing media…' : 'Mark upload complete'}
              onPress={handleQuickUpload}
              disabled={isUploading}
            />
          )}
          {!job.measurementSummary ? (
            <GhostButton
              label={isRequesting ? 'Requesting measurement…' : 'Request measurement run'}
              onPress={handleMeasurementRequest}
              disabled={isRequesting}
            />
          ) : (
            <GhostButton label="Jump to proposals" onPress={() => router.push('/(tabs)/proposals')} />
          )}
        </View>
      </Card>

      {job.measurementSummary ? (
        <>
          <Card>
            <Text style={styles.sectionTitle}>Measurements</Text>
            <InfoRow label="Turf" value={`${job.measurementSummary.turfSqFt.toLocaleString()} sq ft`} />
            <InfoRow label="Beds" value={`${job.measurementSummary.bedSqFt.toLocaleString()} sq ft`} />
            <InfoRow label="Hardscape" value={`${job.measurementSummary.hardscapeLinearFt.toLocaleString()} lf`} />
            <InfoRow label="Mulch" value={`${job.measurementSummary.mulchCubicYd} cu yd`} />
            <InfoRow label="Plants" value={`${job.measurementSummary.plantCount}`} />
            <MaterialBreakdown items={materialItems} />
          </Card>

          {derivedBreakdown ? (
            <Card>
              <Text style={styles.sectionTitle}>Material & labor preview</Text>
              <View style={styles.breakdownGrid}>
                <BreakdownStat label="Mulch" value={`${derivedBreakdown.mulchCubicYd} cu yd`} />
                <BreakdownStat label="Edging" value={`${derivedBreakdown.edgingLinearFt.toLocaleString()} lf`} />
                <BreakdownStat label="Plants" value={`${derivedBreakdown.plantCount}`} />
                <BreakdownStat label="Turf prep" value={`${derivedBreakdown.turfSqFt.toLocaleString()} sq ft`} />
                <BreakdownStat label="Rock" value={`${derivedBreakdown.rockTons} tons`} />
                <BreakdownStat label="Crew hours" value={`${derivedBreakdown.laborHours}`} />
              </View>
            </Card>
          ) : null}
        </>
      ) : null}

      {job.proposalSummary ? (
        <Card>
          <Text style={styles.sectionTitle}>Proposal</Text>
          <InfoRow label="Value" value={`$${job.proposalSummary.totalValue.toLocaleString()}`} />
          <InfoRow label="Margin" value={`${Math.round(job.proposalSummary.grossMarginPct * 100)}%`} />
          <Text style={styles.body}>Deliverables: {job.proposalSummary.deliverables.join(', ')}</Text>
        </Card>
      ) : null}
    </ScrollView>
  );
}

const BreakdownStat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.breakdownStat}>
    <Text style={styles.breakdownLabel}>{label}</Text>
    <Text style={styles.breakdownValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Palette.forest,
  },
  subtitle: {
    color: '#475569',
  },
  sectionTitle: {
    marginTop: Spacing.sm,
    fontWeight: '600',
    color: Palette.night,
  },
  body: {
    color: '#0f172a',
  },
  actions: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  breakdownGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  breakdownStat: {
    width: '45%',
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#475569',
  },
  breakdownValue: {
    fontWeight: '600',
    color: Palette.night,
  },
});
