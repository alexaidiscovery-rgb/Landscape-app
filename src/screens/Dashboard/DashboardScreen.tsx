import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card } from '@/components/layout/Card';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { MetricTile } from '@/components/shared/MetricTile';
import { StatusPill } from '@/components/shared/StatusPill';
import { GhostButton } from '@/components/shared/GhostButton';
import { useJobs } from '@/providers/JobProvider';
import { Palette, Spacing } from '@/constants/design';
import { deriveMaterialBreakdown } from '@/utils/materials';
import { CaptureJob } from '@/types/jobs';
import { useRouter } from 'expo-router';

type StageKey = 'capture' | 'measurement' | 'proposal';

export const DashboardScreen = () => {
  const { jobs, isLoading, refresh } = useJobs();
  const router = useRouter();

  if (isLoading) {
    return (
      <ScreenContainer>
        <Text style={styles.subtitle}>Loading job data…</Text>
      </ScreenContainer>
    );
  }

  const processing = jobs.filter((job) => job.status === 'processing').length;
  const ready = jobs.filter((job) => job.status === 'ready').length;
  const capturing = jobs.filter((job) => job.status === 'capturing' || job.status === 'awaiting-upload').length;
  const measurementComplete = jobs.filter((job) => job.measurementSummary).length;
  const proposalValue = jobs.reduce((sum, job) => sum + (job.proposalSummary?.totalValue ?? 0), 0);
  const avgCoverage = jobs.length
    ? Math.round(jobs.reduce((sum, job) => sum + (job.coverage?.capturedPercent ?? 0), 0) / jobs.length)
    : 0;
  const stalledJobs = jobs
    .filter((job) => (job.status === 'capturing' || job.status === 'awaiting-upload') && job.coverage.capturedPercent < 80)
    .sort((a, b) => a.coverage.capturedPercent - b.coverage.capturedPercent)
    .slice(0, 3);

  const measuredBreakdowns = jobs.filter((job) => job.measurementSummary).map((job) => deriveMaterialBreakdown(job));
  const totalMulch = measuredBreakdowns.reduce((sum, breakdown) => sum + breakdown.mulchCubicYd, 0);
  const totalEdging = measuredBreakdowns.reduce((sum, breakdown) => sum + breakdown.edgingLinearFt, 0);
  const totalPlants = measuredBreakdowns.reduce((sum, breakdown) => sum + breakdown.plantCount, 0);
  const crewHours = measuredBreakdowns.reduce((sum, breakdown) => sum + breakdown.laborHours, 0);

  const sortByUpdatedAsc = (a: CaptureJob, b: CaptureJob) =>
    new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();

  const captureQueue = jobs
    .filter((job) => job.status === 'capturing' || job.status === 'awaiting-upload')
    .sort(sortByUpdatedAsc);
  const measurementQueue = jobs.filter((job) => !job.measurementSummary).sort(sortByUpdatedAsc);
  const proposalQueue = jobs
    .filter((job) => job.measurementSummary && !job.proposalSummary)
    .sort(
      (a, b) =>
        new Date(a.measurementSummary?.lastProcessedAt ?? a.updatedAt).getTime() -
        new Date(b.measurementSummary?.lastProcessedAt ?? b.updatedAt).getTime(),
    );

  const formatJobMeta = (job: CaptureJob) => [job.clientName, job.propertyType, `${job.acreage.toFixed(1)} ac`].join(' • ');

  const getStageNote = (stage: StageKey, job: CaptureJob) => {
    if (stage === 'capture') {
      return `${job.coverage.capturedPercent}% coverage captured`;
    }
    if (stage === 'measurement') {
      return 'Measurements not requested';
    }
    if (stage === 'proposal' && job.measurementSummary) {
      return `${job.measurementSummary.turfSqFt.toLocaleString()} sq ft turf measured`;
    }
    return `Updated ${new Date(job.updatedAt).toLocaleDateString()}`;
  };

  const nextActionRows: { key: StageKey; stageLabel: string; ctaLabel: string; route: string; job?: CaptureJob }[] = [
    {
      key: 'capture',
      stageLabel: 'Capture & upload',
      ctaLabel: 'Open media',
      route: '/(tabs)/media',
      job: captureQueue[0],
    },
    {
      key: 'measurement',
      stageLabel: 'Measurement',
      ctaLabel: 'Open measurements',
      route: '/(tabs)/measurements',
      job: measurementQueue[0],
    },
    {
      key: 'proposal',
      stageLabel: 'Proposal packaging',
      ctaLabel: 'Open proposals',
      route: '/(tabs)/proposals',
      job: proposalQueue[0],
    },
  ];

  return (
    <ScreenContainer>
      <View>
        <Text style={styles.kicker}>Today&apos;s priorities</Text>
        <Text style={styles.title}>Measurement control center</Text>
        <Text style={styles.subtitle}>
          Ground truth capture, BOM generation, and proposal packaging — aligned with the MVP scope + PRD.
        </Text>
      </View>

      <View style={styles.metricRow}>
        <MetricTile label="In capture" value={capturing} caption="Need coverage" />
        <MetricTile label="Processing" value={processing} caption="GPU queue" />
        <MetricTile label="Proposal-ready" value={ready} caption="Send today" />
      </View>

      <Card style={styles.nextActionsCard}>
        <SectionHeader
          title="Next actions"
          subtitle="Focus on the single job that unblocks each lane"
        />
        <View style={styles.nextActionList}>
          {nextActionRows.map((row) => (
            <View key={row.key} style={styles.nextActionRow}>
              <View style={styles.nextActionInfo}>
                <View style={styles.nextActionHeader}>
                  <Text style={styles.nextActionStage}>{row.stageLabel}</Text>
                  {row.job ? <StatusPill status={row.job.status} /> : null}
                </View>
                {row.job ? (
                  <>
                    <Text style={styles.nextActionJobName}>{row.job.name}</Text>
                    <Text style={styles.nextActionMeta}>{formatJobMeta(row.job)}</Text>
                    <Text style={styles.nextActionNote}>{getStageNote(row.key, row.job)}</Text>
                  </>
                ) : (
                  <Text style={styles.nextActionEmpty}>All caught up here.</Text>
                )}
              </View>
              <GhostButton
                label={row.ctaLabel}
                onPress={() => router.push(row.route)}
                style={styles.nextActionButton}
              />
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.healthCard}>
        <SectionHeader
          title="Job health overview"
          subtitle="Coverage, processing, and proposal pipeline status"
        />
        <View style={styles.healthStats}>
          <StatBlock label="Avg coverage" value={`${avgCoverage}%`} />
          <StatBlock label="Measurements done" value={`${measurementComplete}`} />
          <StatBlock label="Proposal value" value={`$${proposalValue.toLocaleString()}`} />
        </View>
        {stalledJobs.length ? (
          <View style={styles.blockerList}>
            <Text style={styles.blockerHeading}>Coverage gaps</Text>
            {stalledJobs.map((job) => (
              <View key={job.id} style={styles.blockerRow}>
                <Text style={styles.blockerName}>{job.name}</Text>
                <Text style={styles.blockerMeta}>{job.coverage.capturedPercent}% · {job.captureMode}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.blockerHeading}>No coverage blockers.</Text>
        )}
      </Card>

      <Card style={styles.healthCard}>
        <SectionHeader
          title="Material & crew forecast"
          subtitle="Measured jobs awaiting proposals"
        />
        <View style={styles.healthStats}>
          <StatBlock label="Mulch" value={`${totalMulch} cu yd`} />
          <StatBlock label="Edging" value={`${totalEdging.toLocaleString()} lf`} />
          <StatBlock label="Plant installs" value={`${totalPlants}`} />
        </View>
        <Text style={styles.forecastNote}>Approx. crew hours pending: {crewHours}</Text>
      </Card>

      <View>
        <SectionHeader
          title="Live jobs"
          subtitle="Tap to view capture + measurement context"
          action={<GhostButton label="Refresh" onPress={refresh} />}
        />
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => router.push(`/job/${item.id}`)}>
              <Card style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>{item.name}</Text>
                    <Text style={styles.jobSubtitle}>{item.clientName}</Text>
                  </View>
                  <StatusPill status={item.status} />
                </View>
                <View style={styles.jobMetaRow}>
                  <Text style={styles.jobMeta}>{item.propertyType}</Text>
                  <Text style={styles.jobMeta}>{item.acreage.toFixed(1)} ac</Text>
                  <Text style={styles.jobMeta}>{item.captureMode}</Text>
                </View>
                <Text style={styles.jobServices}>{item.requestedServices.join(' • ')}</Text>
                {item.nextAction ? <Text style={styles.nextAction}>Next: {item.nextAction}</Text> : null}
              </Card>
            </Pressable>
          )}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        />
      </View>
    </ScreenContainer>
  );
};

const StatBlock = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.statBlock}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  kicker: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: Palette.moss,
    fontWeight: '700',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: Palette.forest,
    marginTop: 6,
  },
  subtitle: {
    color: Palette.night,
    marginTop: 8,
  },
  metricRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  nextActionsCard: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  nextActionList: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  nextActionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  nextActionInfo: {
    flex: 1,
    gap: 4,
  },
  nextActionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  nextActionStage: {
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 0.5,
    color: Palette.moss,
    fontWeight: '700',
  },
  nextActionJobName: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.night,
  },
  nextActionMeta: {
    fontSize: 13,
    color: '#475569',
  },
  nextActionNote: {
    fontSize: 12,
    color: Palette.moss,
    fontWeight: '500',
  },
  nextActionEmpty: {
    fontSize: 13,
    color: '#94A3B8',
  },
  nextActionButton: {
    alignSelf: 'flex-start',
  },
  jobCard: {
    gap: Spacing.sm,
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.night,
  },
  jobSubtitle: {
    color: Palette.night,
    opacity: 0.7,
  },
  jobMetaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  jobMeta: {
    fontSize: 13,
    color: '#475569',
  },
  jobServices: {
    fontSize: 13,
    color: Palette.forest,
    fontWeight: '600',
  },
  nextAction: {
    fontSize: 12,
    color: Palette.amber,
  },
});
