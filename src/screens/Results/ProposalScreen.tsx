import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card } from '@/components/layout/Card';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusPill } from '@/components/shared/StatusPill';
import { TextField } from '@/components/forms/TextField';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { useJobs } from '@/providers/JobProvider';
import { Palette, Spacing } from '@/constants/design';
import { makeId } from '@/utils/id';

const STATUS_OPTIONS: ('draft' | 'sent')[] = ['draft', 'sent'];

export const ProposalScreen = () => {
  const { jobs, recordProposal } = useJobs();

  const proposals = useMemo(() => jobs.filter((job) => job.proposalSummary), [jobs]);
  const autoDrafts = useMemo(() => jobs.filter((job) => job.proposalSummary?.source === 'auto'), [jobs]);
  const pending = useMemo(
    () => jobs.filter((job) => job.status !== 'capturing' && !job.proposalSummary),
    [jobs],
  );

  const focusJob = autoDrafts[0] ?? pending[0];
  const isAutoDraftForm = Boolean(focusJob?.proposalSummary && focusJob.proposalSummary.source === 'auto');

  const [valueInput, setValueInput] = useState('');
  const [marginInput, setMarginInput] = useState('40');
  const [deliverablesInput, setDeliverablesInput] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  const [status, setStatus] = useState<'draft' | 'sent'>('draft');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!focusJob) return;

    if (focusJob.proposalSummary) {
      const draft = focusJob.proposalSummary;
      setValueInput(Math.round(draft.totalValue).toString());
      setDeliverablesInput(draft.deliverables.join(', '));
      setExpiresOn(draft.expiresOn);
      setMarginInput(Math.round((draft.grossMarginPct ?? 0) * 100).toString());
      setStatus(draft.status === 'sent' ? 'sent' : 'draft');
      return;
    }

    const baseAmount = focusJob.measurementSummary ? focusJob.measurementSummary.turfSqFt * 1.3 : 75000;
    setValueInput(Math.round(baseAmount).toString());
    setDeliverablesInput(focusJob.requestedServices.join(', '));
    const defaultExpiry = new Date();
    defaultExpiry.setDate(defaultExpiry.getDate() + 7);
    setExpiresOn(defaultExpiry.toISOString().slice(0, 10));
    setMarginInput('40');
    setStatus('draft');
  }, [focusJob]);

  const handleCreateProposal = async () => {
    if (!focusJob) return;
    const numericValue = Number(valueInput.replace(/[^0-9.]/g, ''));
    if (!numericValue) return;
    const marginPct = Math.min(95, Math.max(5, Number(marginInput) || 0)) / 100;
    const deliverables = deliverablesInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const proposalId = focusJob.proposalSummary?.id ?? makeId('prop');

    setIsSaving(true);
    await recordProposal(focusJob.id, {
      id: proposalId,
      jobId: focusJob.id,
      totalValue: Math.round(numericValue),
      grossMarginPct: marginPct,
      status,
      expiresOn: expiresOn || new Date().toISOString().slice(0, 10),
      deliverables: deliverables.length ? deliverables : focusJob.requestedServices,
      source: 'manual',
    });
    setIsSaving(false);
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Proposal packages" subtitle="BOM → pricing → branded PDF" />

      {focusJob ? (
        <Card>
          <Text style={styles.formHeading}>{isAutoDraftForm ? 'Review auto draft' : 'Generate a proposal'}</Text>
          <Text style={styles.formSubheading}>{focusJob.name}</Text>
          <Text style={styles.formSubtitle}>Client: {focusJob.clientName}</Text>
          {isAutoDraftForm ? (
            <Text style={styles.formContext}>This draft came from the measurement auto-seeding pass—tweak numbers or send it.</Text>
          ) : null}

          <TextField
            label="Proposal total ($)"
            value={valueInput}
            onChangeText={setValueInput}
            keyboardType="numeric"
          />
          <TextField
            label="Target margin (%)"
            value={marginInput}
            onChangeText={setMarginInput}
            keyboardType="numeric"
            helperText="Use blended gross margin for the BOM"
          />
          <TextField
            label="Deliverables (comma separated)"
            value={deliverablesInput}
            onChangeText={setDeliverablesInput}
            multiline
            textAlignVertical="top"
            style={{ minHeight: 70 }}
          />
          <TextField
            label="Expires on"
            value={expiresOn}
            onChangeText={setExpiresOn}
            placeholder="2026-04-05"
          />

          <Text style={styles.statusLabel}>Proposal status</Text>
          <View style={styles.statusRow}>
            {STATUS_OPTIONS.map((option) => (
              <Pressable
                key={option}
                style={[styles.statusChip, status === option && styles.statusChipSelected]}
                onPress={() => setStatus(option)}
              >
                <Text
                  style={[styles.statusChipLabel, status === option && styles.statusChipLabelSelected]}
                >
                  {option === 'draft' ? 'Draft' : 'Send now'}
                </Text>
              </Pressable>
            ))}
          </View>

          <PrimaryButton
            label={isSaving ? (isAutoDraftForm ? 'Updating…' : 'Generating…') : isAutoDraftForm ? 'Update draft' : 'Save proposal'}
            onPress={handleCreateProposal}
            disabled={isSaving || !valueInput}
          />
        </Card>
      ) : (
        <Card>
          <Text style={styles.emptyText}>All jobs already have proposals. Great work.</Text>
        </Card>
      )}

      {proposals.map((job) => (
        <Card key={job.id}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.jobTitle}>{job.name}</Text>
              <Text style={styles.client}>{job.clientName}</Text>
            </View>
            <View style={styles.badgeStack}>
              <StatusPill status={job.proposalSummary?.status ?? 'draft'} />
              {job.proposalSummary?.source === 'auto' ? (
                <View style={styles.autoBadge}>
                  <Text style={styles.autoBadgeLabel}>Auto draft</Text>
                </View>
              ) : null}
            </View>
          </View>
          <Text style={styles.value}>${job.proposalSummary?.totalValue.toLocaleString()}</Text>
          <Text style={styles.meta}>
            Margin {Math.round((job.proposalSummary?.grossMarginPct ?? 0) * 100)}%
          </Text>
          <Text style={styles.meta}>Deliverables: {job.proposalSummary?.deliverables.join(', ')}</Text>
          <Text style={styles.meta}>Expires {job.proposalSummary?.expiresOn}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badgeStack: {
    alignItems: 'flex-end',
    gap: 6,
  },
  autoBadge: {
    backgroundColor: '#ecfccb',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
  },
  autoBadgeLabel: {
    fontSize: 11,
    color: Palette.forest,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  client: {
    color: '#475569',
  },
  value: {
    fontSize: 26,
    fontWeight: '700',
    color: Palette.forest,
    marginVertical: 8,
  },
  meta: {
    fontSize: 13,
    color: '#475569',
  },
  formHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.night,
    marginBottom: Spacing.xs,
  },
  formSubheading: {
    fontSize: 16,
    color: Palette.forest,
    marginBottom: 2,
    fontWeight: '600',
  },
  formSubtitle: {
    fontSize: 13,
    color: '#475569',
    marginBottom: Spacing.sm,
  },
  formContext: {
    fontSize: 12,
    color: '#475569',
    marginBottom: Spacing.sm,
  },
  statusLabel: {
    fontWeight: '600',
    marginBottom: 4,
    color: Palette.night,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statusChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Palette.stone,
    borderRadius: 999,
  },
  statusChipSelected: {
    backgroundColor: Palette.meadow,
    borderColor: Palette.forest,
  },
  statusChipLabel: {
    color: Palette.night,
    fontWeight: '500',
  },
  statusChipLabelSelected: {
    color: Palette.forest,
    fontWeight: '700',
  },
  emptyText: {
    color: Palette.night,
  },
});
