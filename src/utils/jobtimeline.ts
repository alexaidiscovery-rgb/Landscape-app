import { CaptureJob } from '@/types/jobs';

export type TimelineStep = {
  id: string;
  label: string;
  status: 'pending' | 'in-progress' | 'complete';
  detail: string;
};

export const buildJobTimeline = (job: CaptureJob): TimelineStep[] => {
  const hasMedia = job.coverage.capturedPercent >= 80 || job.mediaTasks.some((task) => task.status === 'uploaded');
  const measurementComplete = Boolean(job.measurementSummary);
  const proposalComplete = Boolean(job.proposalSummary);
  const isProcessing = job.status === 'processing';

  return [
    {
      id: 'capture-intake',
      label: 'Capture intake',
      status: 'complete',
      detail: `${job.propertyType} · ${job.acreage.toFixed(1)} ac · ${job.captureMode}`,
    },
    {
      id: 'media-upload',
      label: 'Media upload',
      status: hasMedia ? 'complete' : job.status === 'awaiting-upload' || job.status === 'capturing' ? 'in-progress' : 'pending',
      detail: hasMedia ? `${job.coverage.capturedPercent}% coverage achieved` : 'Pending required photo/video set',
    },
    {
      id: 'measurement-run',
      label: 'Measurement run',
      status: measurementComplete ? 'complete' : isProcessing ? 'in-progress' : 'pending',
      detail: measurementComplete
        ? `Processed ${job.measurementSummary?.confidence ?? 'medium'} confidence`
        : isProcessing
        ? 'Photogrammetry + segmentation in queue'
        : 'Awaiting upload or manual trigger',
    },
    {
      id: 'proposal-package',
      label: 'Proposal package',
      status: proposalComplete ? 'complete' : measurementComplete ? 'in-progress' : 'pending',
      detail: proposalComplete
        ? `Expires ${job.proposalSummary?.expiresOn}`
        : measurementComplete
        ? 'Needs BOM review + pricing'
        : 'Unlocks after measurement run',
    },
  ];
};
