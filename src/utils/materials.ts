import { CaptureJob, MeasurementSummary } from '@/types/jobs';

export type MaterialLineItem = {
  label: string;
  quantity: string;
  note?: string;
};

export const buildMaterialPlan = (summary: MeasurementSummary): MaterialLineItem[] => {
  const items: MaterialLineItem[] = [];
  items.push({ label: 'Turf prep', quantity: `${summary.turfSqFt.toLocaleString()} sq ft`, note: 'Finish grade + top-dress' });
  items.push({ label: 'Bed redefine', quantity: `${summary.bedSqFt.toLocaleString()} sq ft`, note: 'Edge + weed suppression' });
  items.push({ label: 'Mulch', quantity: `${summary.mulchCubicYd} cu yd`, note: 'Triple-shred hardwood' });
  items.push({ label: 'Hardscape edging', quantity: `${summary.hardscapeLinearFt.toLocaleString()} lf`, note: 'Steel or paver restraint' });
  items.push({ label: 'Plant installs', quantity: `${summary.plantCount} units`, note: 'Shrubs/perennials mix' });
  return items;
};

export type MaterialBreakdown = {
  turfSqFt: number;
  mulchCubicYd: number;
  rockTons: number;
  edgingLinearFt: number;
  plantCount: number;
  laborHours: number;
};

const fallbackNumber = (value?: number, fallback?: number) => {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  return fallback ?? 0;
};

export const deriveMaterialBreakdown = (job: CaptureJob): MaterialBreakdown => {
  const acreage = job.acreage || 0;
  const summary = job.measurementSummary;

  const turfSqFt = fallbackNumber(summary?.turfSqFt, Math.round(acreage * 43560 * 0.7));
  const mulchCubicYd = fallbackNumber(summary?.mulchCubicYd, Math.round(turfSqFt * 0.0025));
  const rockTons = Math.max(1, Math.round(fallbackNumber(summary?.hardscapeLinearFt, acreage * 380) * 0.05 / 5));
  const edgingLinearFt = Math.round(fallbackNumber(summary?.hardscapeLinearFt, acreage * 380));
  const plantCount = fallbackNumber(summary?.plantCount, Math.round(acreage * 320));
  const laborHours = Math.round((turfSqFt / 1000 + mulchCubicYd / 5 + edgingLinearFt / 80) * 1.3);

  return {
    turfSqFt,
    mulchCubicYd,
    rockTons,
    edgingLinearFt,
    plantCount,
    laborHours,
  };
};
