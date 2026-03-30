import { CaptureJob, ProposalSummary } from '@/types/jobs';
import { deriveMaterialBreakdown } from '@/utils/materials';
import { makeId } from '@/utils/id';

const addDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const formatDeliverables = (jobLabel: string, value: string) => `${jobLabel} ${value}`;

export const buildAutoProposal = (job: CaptureJob): ProposalSummary => {
  if (!job.measurementSummary) {
    throw new Error('Cannot build auto proposal without a measurement summary');
  }

  const breakdown = deriveMaterialBreakdown(job);

  const materialTotal =
    breakdown.turfSqFt * 0.35 +
    breakdown.mulchCubicYd * 85 +
    breakdown.edgingLinearFt * 18 +
    breakdown.rockTons * 190 +
    breakdown.plantCount * 60;

  const laborTotal = breakdown.laborHours * 85;
  const totalValue = Math.round(materialTotal + laborTotal);

  const deliverables: string[] = [];
  if (breakdown.turfSqFt > 0) {
    deliverables.push(formatDeliverables('Prep & grade', `${breakdown.turfSqFt.toLocaleString()} sq ft turf`));
  }
  if (breakdown.mulchCubicYd > 0) {
    deliverables.push(formatDeliverables('Install', `${breakdown.mulchCubicYd} cu yd mulch`));
  }
  if (breakdown.edgingLinearFt > 0) {
    deliverables.push(formatDeliverables('Set', `${breakdown.edgingLinearFt.toLocaleString()} lf edging`));
  }
  if (breakdown.rockTons > 0) {
    deliverables.push(formatDeliverables('Place', `${breakdown.rockTons} tons stone`));
  }
  if (breakdown.plantCount > 0) {
    deliverables.push(formatDeliverables('Plant', `${breakdown.plantCount} shrubs/perennials`));
  }

  if (!deliverables.length) {
    deliverables.push('Landscape enhancements per scope');
  }

  return {
    id: makeId('prop'),
    jobId: job.id,
    totalValue,
    grossMarginPct: 0.42,
    status: 'draft',
    expiresOn: addDays(7),
    deliverables,
    source: 'auto',
  };
};
