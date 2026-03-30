/**
 * High-level states a capture job can move through while the contractor works.
 */
export type JobStatus = 'draft' | 'capturing' | 'awaiting-upload' | 'processing' | 'ready';
export type ConfidenceBand = 'high' | 'medium' | 'low';

/**
 * Condensed measurement output that drives the downstream proposal UI.
 */
export type MeasurementSummary = {
  turfSqFt: number;
  bedSqFt: number;
  hardscapeLinearFt: number;
  mulchCubicYd: number;
  plantCount: number;
  confidence: ConfidenceBand;
  lastProcessedAt: string;
  processingEtaMinutes?: number;
};

/**
 * Minimal proposal payload until we stand up the real estimator service.
 */
export type ProposalSummary = {
  id: string;
  jobId: string;
  totalValue: number;
  grossMarginPct: number;
  status: 'draft' | 'sent' | 'approved';
  expiresOn: string;
  deliverables: string[];
  source?: 'auto' | 'manual';
};

export type MediaTaskStatus = 'pending' | 'in-progress' | 'uploaded';

export type MediaTask = {
  id: string;
  label: string;
  status: MediaTaskStatus;
  owner: string;
  notes?: string;
};

/**
 * Primary job record seeded in the fake backend and surfaced through providers.
 */
export type CaptureJob = {
  id: string;
  name: string;
  clientName: string;
  propertyType: string;
  acreage: number;
  captureMode: string;
  requestedServices: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  status: JobStatus;
  coverage: {
    capturedPercent: number;
    missingAreas: string[];
  };
  requiredMedia: string[];
  mediaTasks: MediaTask[];
  measurementSummary?: MeasurementSummary;
  proposalSummary?: ProposalSummary;
  nextAction?: string;
};

export type NewJobPayload = Pick<
  CaptureJob,
  'name' | 'clientName' | 'propertyType' | 'acreage' | 'captureMode' | 'requestedServices' | 'notes'
> & { nextAction?: string };

export type MediaAssetStub = {
  id: string;
  type: 'photo' | 'video' | 'lidar';
  uri?: string;
  capturedAt?: string;
};

/**
 * Payload used by the fake media upload stub so we can simulate coverage changes.
 */
export type MediaUploadRequest = {
  jobId: string;
  coveragePercent: number;
  missingAreas?: string[];
  assets: MediaAssetStub[];
};

/**
 * Payload used when requesting measurement processing from the fake backend.
 */
export type MeasurementRequestPayload = {
  jobId: string;
  mode: 'photogrammetry' | 'lidar' | 'ar';
  priority?: 'standard' | 'rush';
  notes?: string;
};

/**
 * Contract that any future backend client should satisfy so providers stay untouched.
 */
export type JobServiceAPI = {
  fetchJobs: () => Promise<CaptureJob[]>;
  createJob: (payload: NewJobPayload) => Promise<CaptureJob>;
  updateJobStatus: (jobId: string, status: JobStatus) => Promise<CaptureJob | undefined>;
  submitMediaUpload: (payload: MediaUploadRequest) => Promise<CaptureJob | undefined>;
  requestMeasurement: (payload: MeasurementRequestPayload) => Promise<MeasurementSummary | undefined>;
  recordProposal: (jobId: string, summary: ProposalSummary) => Promise<ProposalSummary | undefined>;
};
