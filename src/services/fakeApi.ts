import jobsFixture from '@/services/fixtures/jobs.json';
import {
  CaptureJob,
  JobStatus,
  MeasurementRequestPayload,
  MeasurementSummary,
  MediaUploadRequest,
  NewJobPayload,
  ProposalSummary,
  JobServiceAPI,
} from '@/types/jobs';
import { MEDIA_REQUIREMENTS } from '@/constants/capture';
import { makeId } from '@/utils/id';

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

let jobsCache: CaptureJob[] = (jobsFixture as CaptureJob[]).map((job) => ({ ...job }));

const cloneJobs = () => jobsCache.map((job) => ({ ...job }));

const deriveMeasurementFromAcreage = (acreage: number): MeasurementSummary => {
  const turfSqFt = Math.max(1, Math.round(acreage * 43560 * 0.75));
  return {
    turfSqFt,
    bedSqFt: Math.round(turfSqFt * 0.28),
    hardscapeLinearFt: Math.round(acreage * 380),
    mulchCubicYd: Math.round(acreage * 110),
    plantCount: Math.round(acreage * 320),
    confidence: 'medium',
    lastProcessedAt: new Date().toISOString(),
    processingEtaMinutes: 5,
  };
};

export const FakeApi: JobServiceAPI = {
  async fetchJobs(): Promise<CaptureJob[]> {
    await delay();
    return cloneJobs();
  },

  async createJob(payload: NewJobPayload): Promise<CaptureJob> {
    await delay();
    const newJob: CaptureJob = {
      ...payload,
      id: makeId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'capturing',
      coverage: { capturedPercent: 0, missingAreas: [] },
      requiredMedia: MEDIA_REQUIREMENTS,
      mediaTasks: MEDIA_REQUIREMENTS.map((label, idx) => ({
        id: `${payload.clientName}-${idx}`,
        label,
        status: 'pending',
        owner: 'You',
      })),
    };
    jobsCache = [newJob, ...jobsCache];
    return { ...newJob };
  },

  async updateJobStatus(jobId: string, status: JobStatus): Promise<CaptureJob | undefined> {
    await delay(250);
    jobsCache = jobsCache.map((job) =>
      job.id === jobId
        ? {
            ...job,
            status,
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    return jobsCache.find((job) => job.id === jobId);
  },

  async submitMediaUpload(payload: MediaUploadRequest): Promise<CaptureJob | undefined> {
    await delay(350);
    jobsCache = jobsCache.map((job) => {
      if (job.id !== payload.jobId) return job;
      return {
        ...job,
        coverage: {
          capturedPercent: payload.coveragePercent,
          missingAreas: payload.missingAreas ?? job.coverage.missingAreas,
        },
        mediaTasks: job.mediaTasks.map((task) => ({
          ...task,
          status: payload.assets.length ? 'uploaded' : task.status,
        })),
        status: payload.coveragePercent >= 80 ? 'processing' : 'capturing',
        updatedAt: new Date().toISOString(),
      };
    });
    return jobsCache.find((job) => job.id === payload.jobId);
  },

  async requestMeasurement(payload: MeasurementRequestPayload): Promise<MeasurementSummary | undefined> {
    await delay(600);
    const job = jobsCache.find((item) => item.id === payload.jobId);
    if (!job) return undefined;
    const summary = deriveMeasurementFromAcreage(job.acreage);
    jobsCache = jobsCache.map((item) =>
      item.id === job.id
        ? {
            ...item,
            measurementSummary: summary,
            status: 'ready',
          }
        : item,
    );
    return summary;
  },

  async recordProposal(jobId: string, proposal: ProposalSummary): Promise<ProposalSummary | undefined> {
    await delay(300);
    const finalProposal: ProposalSummary = { ...proposal, source: proposal.source ?? 'manual' };
    jobsCache = jobsCache.map((job) => (job.id === jobId ? { ...job, proposalSummary: finalProposal } : job));
    return finalProposal;
  },
};
