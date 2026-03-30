import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from 'react';
import {
  CaptureJob,
  JobStatus,
  MeasurementRequestPayload,
  MeasurementSummary,
  MediaUploadRequest,
  NewJobPayload,
  ProposalSummary,
} from '@/types/jobs';
import { FakeApi } from '@/services/fakeApi';
import { buildAutoProposal } from '@/utils/proposals';

export type JobContextValue = {
  jobs: CaptureJob[];
  isLoading: boolean;
  refresh: () => Promise<void>;
  addJob: (payload: NewJobPayload) => Promise<CaptureJob>;
  updateJobStatus: (jobId: string, status: JobStatus) => Promise<void>;
  submitMediaUpload: (payload: MediaUploadRequest) => Promise<CaptureJob | undefined>;
  requestMeasurement: (payload: MeasurementRequestPayload) => Promise<MeasurementSummary | undefined>;
  recordProposal: (jobId: string, summary: ProposalSummary) => Promise<ProposalSummary | undefined>;
};

const JobContext = createContext<JobContextValue | undefined>(undefined);

export const JobProvider = ({ children }: { children: ReactNode }) => {
  const [jobs, setJobs] = useState<CaptureJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const data = await FakeApi.fetchJobs();
    setJobs(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addJob = useCallback<JobContextValue['addJob']>(async (payload) => {
    const created = await FakeApi.createJob(payload);
    setJobs((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateJobStatus = useCallback(async (jobId: string, status: JobStatus) => {
    const updated = await FakeApi.updateJobStatus(jobId, status);
    if (!updated) return;
    setJobs((prev) => prev.map((job) => (job.id === jobId ? updated : job)));
  }, []);

  const submitMediaUpload = useCallback(async (payload: MediaUploadRequest) => {
    const updated = await FakeApi.submitMediaUpload(payload);
    if (!updated) return undefined;
    setJobs((prev) => prev.map((job) => (job.id === payload.jobId ? updated : job)));
    return updated;
  }, []);

  const requestMeasurement = useCallback(
    async (payload: MeasurementRequestPayload) => {
      const summary = await FakeApi.requestMeasurement(payload);
      if (!summary) return undefined;

      const targetJob = jobs.find((job) => job.id === payload.jobId);
      let autoDraft: ProposalSummary | undefined;

      if (targetJob) {
        const jobWithSummary: CaptureJob = {
          ...targetJob,
          measurementSummary: summary,
          status: 'ready' as JobStatus,
        };
        const shouldGenerate = !targetJob.proposalSummary || targetJob.proposalSummary.source === 'auto';
        if (shouldGenerate) {
          autoDraft = buildAutoProposal(jobWithSummary);
          await FakeApi.recordProposal(jobWithSummary.id, autoDraft);
        }
      }

      setJobs((prev) =>
        prev.map((job) => {
          if (job.id !== payload.jobId) return job;
          const base: CaptureJob = { ...job, measurementSummary: summary, status: 'ready' };
          return autoDraft ? { ...base, proposalSummary: autoDraft } : base;
        }),
      );

      return summary;
    },
    [jobs],
  );

  const recordProposal = useCallback(async (jobId: string, summary: ProposalSummary) => {
    const created = await FakeApi.recordProposal(jobId, summary);
    if (!created) return undefined;
    setJobs((prev) => prev.map((job) => (job.id === jobId ? { ...job, proposalSummary: created } : job)));
    return created;
  }, []);

  const value = useMemo(
    () => ({ jobs, isLoading, refresh, addJob, updateJobStatus, submitMediaUpload, requestMeasurement, recordProposal }),
    [jobs, isLoading, refresh, addJob, updateJobStatus, submitMediaUpload, requestMeasurement, recordProposal],
  );

  return <JobContext.Provider value={value}>{children}</JobContext.Provider>;
};

export const useJobs = () => {
  const ctx = useContext(JobContext);
  if (!ctx) {
    throw new Error('useJobs must be used within JobProvider');
  }
  return ctx;
};
